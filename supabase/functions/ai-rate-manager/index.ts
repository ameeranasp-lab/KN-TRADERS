import { createClient } from 'npm:@supabase/supabase-js@2.81.1';
import { loadFeed, proposeRates } from './feed.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
});
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Proposal = ReturnType<typeof proposeRates>[number] & { id: string };

// The model only explains supplied evidence. Its response never enters pricing arithmetic.
async function explainRates(proposals: Proposal[], apiKey: string) {
  const explanations: { id: string; explanation: string }[] = [];
  if (!proposals.length) return explanations;
  try {
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(12000),
      body: JSON.stringify({
        model: 'openai/gpt-5.6-sol',
        reasoning_effort: 'none',
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: 'Explain each proposed buying rate for a KN TRADERS administrator in one short sentence. Use only the supplied record, with no outside market claims or new prices. Return JSON {items:[{id,explanation}]} using the exact IDs.' },
          { role: 'user', content: JSON.stringify(proposals.map(row => ({
            id: row.id, material: row.material, grade: row.grade, unit: row.unit,
            marketRate: row.market_rate, buyingRate: row.suggested_rate, margin: row.margin_percent,
          }))) },
        ],
      }),
    });
    if (!response.ok) return explanations;
    const result = await response.json();
    const parsed = JSON.parse(result.choices?.[0]?.message?.content ?? '{}');
    if (!Array.isArray(parsed.items)) return explanations;
    const byId = new Map(proposals.map(row => [row.id, row]));
    for (const item of parsed.items) {
      if (typeof item?.id !== 'string' || typeof item.explanation !== 'string') continue;
      const row = byId.get(item.id);
      const copy = item.explanation.trim();
      if (!row || !copy) continue;
      byId.delete(item.id);
      explanations.push({ id: row.id, explanation: `${row.reasoning} AI summary: ${copy.slice(0, 250)}` });
    }
  } catch {
    // Evidence and pricing remain available when the optional explanation service is down.
  }
  return explanations;
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Use POST.' }, 405);

  const url = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const token = /^Bearer +(.+)$/i.exec(req.headers.get('Authorization') ?? '')?.[1].trim();
  if (!token) return json({ error: 'Unauthorized' }, 401);
  if (!url || !key) return json({ error: 'Rate manager is unavailable.' }, 503);
  const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

  try {
    const body = await req.json().catch(() => ({}));
    const action = body?.action ?? 'run';
    const scheduled = token === key;
    if (!scheduled) {
      const { data, error } = await admin.auth.getUser(token);
      if (error || !data?.user) return json({ error: 'Unauthorized' }, 401);
      const { data: isAdmin } = await admin.rpc('is_admin', { user_id: data.user.id });
      if (!isAdmin) return json({ error: 'Admin access required' }, 403);
    }

    if (action === 'apply') {
      const ids: unknown[] = Array.isArray(body.ids) ? body.ids : [];
      if (!ids.length || ids.length > 1000 || ids.some(id => typeof id !== 'string' || !uuid.test(id))) {
        return json({ error: 'Provide valid suggestion IDs.' }, 400);
      }
      const { data, error } = await admin.rpc('publish_sourced_scrap_rates', { suggestion_ids: ids });
      if (error) return json({ error: 'Could not publish sourced rates. Verify the market rate migration.' }, 503);
      return json({ applied: data });
    }
    if (action !== 'run') return json({ error: 'Unknown action.' }, 400);

    let feedUrl: URL;
    try {
      feedUrl = new URL(Deno.env.get('SCRAP_MARKET_FEED_URL') ?? '');
      if (feedUrl.protocol !== 'https:' || feedUrl.username || feedUrl.password || feedUrl.hash) throw new Error();
    } catch {
      return json({ error: 'Configure an approved HTTPS scrap market feed before running pricing.' }, 503);
    }

    const [settingsResult, ratesResult] = await Promise.all([
      admin.from('rate_settings').select('target_margin_percent, auto_apply').eq('id', true).single(),
      admin.from('live_scrap_rates').select('*').eq('is_active', true).order('sort_order'),
    ]);
    if (settingsResult.error || ratesResult.error) return json({ error: 'Could not load rate settings.' }, 503);
    if (!ratesResult.data?.length) return json({ error: 'No active materials configured.' }, 409);

    const configuredMargin = Number(settingsResult.data.target_margin_percent);
    const margin = scheduled ? configuredMargin : body?.margin ?? configuredMargin;
    if (typeof margin !== 'number' || !Number.isFinite(margin) || margin < 5 || margin > 70) {
      return json({ error: 'The target margin must be between 5% and 70%.' }, 400);
    }

    let observations;
    try {
      observations = await loadFeed(feedUrl, Deno.env.get('SCRAP_MARKET_FEED_TOKEN'));
    } catch {
      return json({ error: 'Could not read verified market observations from the configured feed.' }, 502);
    }
    const source = feedUrl.origin + feedUrl.pathname;
    const proposals = proposeRates(ratesResult.data, observations, margin, source);
    if (!proposals.length) return json({ error: 'No fresh matching market observations within the 20% movement limit.' }, 409);

    const { data: inserted, error: insertError } = await admin.from('rate_suggestions')
      .upsert(proposals, { onConflict: 'rate_id,source_observed_at', ignoreDuplicates: true })
      .select('id, rate_id');
    if (insertError) return json({ error: 'Could not save sourced rates. Verify the market rate migration.' }, 503);

    const autoApply = settingsResult.data.auto_apply === true;
    let applied = 0;
    if (autoApply) {
      // Match observations already stored by an earlier run as well as new inserts.
      const observationsByRate = new Map(proposals.map(row => [row.rate_id, Date.parse(row.source_observed_at)]));
      const { data: pending, error: pendingError } = await admin.from('rate_suggestions')
        .select('id,rate_id,source_observed_at')
        .eq('status', 'pending')
        .in('rate_id', Array.from(observationsByRate.keys()))
        .gte('source_observed_at', new Date(Date.now() - 3_600_000).toISOString());
      if (pendingError) return json({ error: 'Could not load pending sourced rates. Retry the market refresh.' }, 503);
      const ids = pending.filter(row => observationsByRate.get(row.rate_id) === Date.parse(row.source_observed_at)).map(row => row.id);
      if (ids.length) {
        const { data, error } = await admin.rpc('publish_sourced_scrap_rates', { suggestion_ids: ids, automatic: true });
        if (error) return json({ error: 'Saved sourced suggestions, but publishing failed. Retry the market refresh.' }, 503);
        applied = data;
      }
    }

    const apiKey = Deno.env.get('LOVABLE_API_KEY');
    if (apiKey && inserted.length) {
      const byId = new Map(proposals.map(row => [row.rate_id, row]));
      const savedProposals = inserted.flatMap(({ id, rate_id }) => {
        const proposal = byId.get(rate_id);
        return proposal ? [{ ...proposal, id }] : [];
      });
      const explanations = await explainRates(savedProposals, apiKey);
      await Promise.all(explanations.map(({ id, explanation }) =>
        admin.from('rate_suggestions').update({ reasoning: explanation }).eq('id', id)));
    }

    const now = new Date().toISOString();
    await admin.from('rate_settings').update({ last_run_at: now, updated_at: now }).eq('id', true);

    return json({ suggested: inserted.length, applied, auto_apply: autoApply, margin });
  } catch {
    return json({ error: 'The rate manager is unavailable.' }, 503);
  }
});
