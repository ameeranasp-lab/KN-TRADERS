import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

interface Suggestion {
  material: string;
  market_rate: number;
  suggested_rate: number;
  reasoning: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
  const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!SUPABASE_URL || !SERVICE_KEY) return json({ error: 'Service not configured' }, 500);
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

  if (!LOVABLE_API_KEY) return json({ error: "AI service not configured" }, 500);

  const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // ---- Authorize: admin user JWT, or service-role key (scheduled runs) ----
  const authHeader = req.headers.get("Authorization") ?? "";
  const token = authHeader.replace("Bearer ", "").trim();
  if (!token) return json({ error: "Unauthorized" }, 401);

  let isScheduled = false;
  if (token === SERVICE_KEY) {
    isScheduled = true;
  } else {
    const { data: userData, error: userErr } = await admin.auth.getUser(token);
    if (userErr || !userData?.user) return json({ error: "Unauthorized" }, 401);
    const { data: adminCheck, error: roleError } = await admin.from('user_roles').select('user_id').eq('user_id', userData.user.id).eq('role', 'admin').maybeSingle();
    if (roleError || !adminCheck) return json({ error: "Admin access required" }, 403);
  }

  try {
    const body = await req.json().catch(() => ({}));
    const overrideMargin = typeof body?.margin === "number" ? body.margin : null;
    const action = typeof body?.action === "string" ? body.action : "run";

    // ---- Apply approved suggestions to the live rates (admin approval flow) ----
    if (action === "apply") {
      const ids: string[] = Array.isArray(body?.ids) ? body.ids.filter((i: unknown) => typeof i === "string") : [];
      if (!ids.length) return json({ error: "No suggestion ids provided" }, 400);

      const { data: suggestions, error: sErr } = await admin
        .from("rate_suggestions")
        .select("*")
        .in("id", ids)
        .eq("status", "pending");
      if (sErr) return json({ error: "Could not load suggestions" }, 500);
      if (!suggestions?.length) return json({ error: "No pending suggestions found" }, 404);

      const appliedIds: string[] = [];
      for (const s of suggestions) {
        const { data: updated, error: upErr } = await admin
          .from("live_scrap_rates")
          .update({
            rate: s.suggested_rate,
            market_rate: s.market_rate,
            margin_percent: s.margin_percent,
            trend:
              Number(s.suggested_rate) > Number(s.current_rate ?? 0)
                ? "up"
                : Number(s.suggested_rate) < Number(s.current_rate ?? 0)
                  ? "down"
                  : "stable",
            updated_by: "ai-approved",
            updated_at: new Date().toISOString(),
          })
          .eq("material", s.material)
          .eq("category", s.category)
          .eq("unit", s.unit)
          .select('id');
        if (upErr || !updated?.length) {
          console.error("Apply failed", s.material, upErr);
          continue;
        }
        appliedIds.push(s.id);
        await admin
          .from("scrap_rate_history")
          .insert({ item_name: s.material, rate: s.suggested_rate, unit: s.unit });
      }

      if (appliedIds.length) await admin
        .from("rate_suggestions")
        .update({ status: "approved", reviewed_at: new Date().toISOString() })
        .in("id", appliedIds);

      return json({ applied: appliedIds.length, failed: suggestions.length - appliedIds.length });
    }

    const [{ data: settings }, { data: liveRates }] = await Promise.all([
      admin.from("rate_settings").select("*").eq("id", true).maybeSingle(),
      admin.from("live_scrap_rates").select("*").eq('is_active', true).order("sort_order"),
    ]);

    if (!liveRates?.length) return json({ error: "No rate items configured" }, 500);

    const margin = overrideMargin ?? Number(settings?.target_margin_percent ?? 25);
    if (!Number.isFinite(margin) || margin < 5 || margin > 70) return json({ error: 'Profit margin must be between 5% and 70%' }, 400);
    const autoApply = Boolean(settings?.auto_apply);

    const itemList = liveRates
      .map((r) => `${r.material} (${r.category}, per ${r.unit}) — current buying rate ₹${r.rate}`)
      .join("\n");

    const prompt = `You are the pricing manager for KN TRADERS, a scrap buying business in Pattambi, Palakkad, Kerala, India.

Today is ${new Date().toISOString().slice(0, 10)}.

For each item below, estimate today's realistic RESALE / market value in India (₹ per unit) that a scrap dealer in Kerala can sell it for. Then compute the BUYING rate we should offer customers so that KN Traders keeps a gross profit margin of about ${margin}% on resale.

Formula: suggested_rate = round(market_rate * (1 - ${margin}/100)).

Rules:
- Be conservative and realistic. Never invent inflated market prices.
- Buying rates must stay commercially sensible for Kerala household and industrial scrap.
- Do not change a rate by more than 20% from the current buying rate in a single update.
- For items priced per piece (phones, laptops) use a sensible per-piece resale value.
- Keep every rate a whole number in rupees.

Items:
${itemList}

Return JSON only, in this shape:
{"items":[{"material":"Copper","market_rate":760,"suggested_rate":600,"reasoning":"one short sentence"}]}
Include every item exactly once, using the material names given.`;

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-5.6-sol",
        reasoning_effort: "none",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "You are a precise commodity pricing analyst. Reply with JSON only." },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (!aiRes.ok) {
      if (aiRes.status === 429) return json({ error: "AI rate limit reached. Try again shortly." }, 429);
      if (aiRes.status === 402) return json({ error: "AI credits exhausted." }, 402);
      const detail = await aiRes.text();
      console.error("AI gateway error", aiRes.status, detail);
      return json({ error: "AI pricing request failed" }, 502);
    }

    const aiJson = await aiRes.json();
    const raw = aiJson.choices?.[0]?.message?.content ?? "";
    let parsed: { items?: Suggestion[] };
    try {
      parsed = JSON.parse(raw.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim());
    } catch (e) {
      console.error("Failed to parse AI output", raw.slice(0, 500));
      return json({ error: "AI returned an unreadable response" }, 502);
    }

    const byMaterial = new Map(liveRates.map((r) => [r.material.toLowerCase(), r]));
    const batchId = crypto.randomUUID();

    const rows = (parsed.items ?? [])
      .map((s) => {
        const live = byMaterial.get(String(s.material ?? "").toLowerCase());
        if (!live) return null;
        const market = Math.round(Number(s.market_rate));
        let suggested = Math.round(Number(s.suggested_rate));
        if (!Number.isFinite(market) || !Number.isFinite(suggested) || suggested <= 0) return null;
        // Safety clamp: never move more than 20% from the current live rate.
        const current = Number(live.rate);
        const maxUp = Math.round(current * 1.2);
        const minDown = Math.round(current * 0.8);
        suggested = Math.min(maxUp, Math.max(minDown, suggested));
        return {
          batch_id: batchId,
          category: live.category,
          material: live.material,
          unit: live.unit,
          current_rate: current,
          market_rate: market,
          suggested_rate: suggested,
          margin_percent: margin,
          reasoning: String(s.reasoning ?? "").slice(0, 400),
          status: "pending",
          reviewed_at: null,
        };
      })
      .filter(Boolean) as Record<string, unknown>[];

    if (!rows.length) return json({ error: "AI returned no usable rates" }, 502);

    const { data: savedRows, error: insertErr } = await admin.from("rate_suggestions").insert(rows).select('*');
    if (insertErr) {
      console.error("Insert suggestions failed", insertErr);
      return json({ error: "Could not save suggestions" }, 500);
    }

    let applied = 0;
    if (autoApply) {
      for (const row of savedRows ?? []) {
        const { data: updated, error: upErr } = await admin
          .from("live_scrap_rates")
          .update({
            rate: row.suggested_rate,
            market_rate: row.market_rate,
            margin_percent: margin,
            trend:
              Number(row.suggested_rate) > Number(row.current_rate)
                ? "up"
                : Number(row.suggested_rate) < Number(row.current_rate)
                  ? "down"
                  : "stable",
            updated_by: isScheduled ? "ai-auto" : "ai-admin",
            updated_at: new Date().toISOString(),
          })
          .eq("material", row.material as string)
          .eq('category', row.category)
          .eq('unit', row.unit)
          .select('id');
        if (upErr || !updated?.length) {
          console.error("Rate update failed", row.material, upErr);
          continue;
        }
        applied++;
        await admin.from('rate_suggestions').update({ status: 'approved', reviewed_at: new Date().toISOString() }).eq('id', row.id);
        await admin.from("scrap_rate_history").insert({
          item_name: row.material as string,
          rate: row.suggested_rate as number,
          unit: row.unit as string,
        });
      }
    }

    await admin
      .from("rate_settings")
      .update({ last_run_at: new Date().toISOString(), updated_at: new Date().toISOString() })
      .eq("id", true);

    return json({ batch_id: batchId, suggested: rows.length, applied, auto_apply: autoApply, margin });
  } catch (error) {
    console.error("ai-rate-manager error", error);
    return json({ error: error instanceof Error ? error.message : "Unknown error" }, 500);
  }
});
