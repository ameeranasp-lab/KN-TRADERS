import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== 'POST') return new Response(JSON.stringify({error:'Use POST.'}),{status:405,headers:{...corsHeaders,'Content-Type':'application/json'}});

  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  if (!LOVABLE_API_KEY) {
    return new Response(JSON.stringify({ error: "AI service not configured" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const { messages } = await req.json();
    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: "messages is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Keep the request bounded and drop anything that isn't plain chat text.
    const history = messages
      .filter((m: any) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .slice(-14)
      .map((m: any) => ({ role: m.role, content: m.content.slice(0, 2000) }));

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );

    const { data: rates, error: rateError } = await supabase
      .from("live_scrap_rates")
      .select("category, material, rate, unit, description")
      .eq("is_active", true)
      .order("sort_order");

    if (rateError) return new Response(JSON.stringify({error:'Current rates could not be loaded. Please contact KN TRADERS.'}),{status:503,headers:{...corsHeaders,'Content-Type':'application/json'}});
    const rateTable = (rates ?? [])
      .map((r) => `- ${r.material} (${r.category}): ${Number.isFinite(Number(r.rate)) && Number(r.rate)>0 ? `₹${Number(r.rate)} per ${r.unit}` : 'Request Current Quote'} — ${r.description}`)
      .join("\n");

    const system = `You are the KN TRADERS scrap pricing assistant. KN TRADERS buys scrap in Pattambi, Palakkad, Kerala, India.

PUBLIC INDICATIVE RATES (not a binding offer, guaranteed live market feed or final quotation):
${rateTable}

Business facts:
- Enquiries are welcome across India. Acceptance, collection and transport depend on material, quantity, condition, location and commercial feasibility. The team must confirm arrangements. Never invent a distance, transport fee, free collection promise or guaranteed availability.
- Phone / WhatsApp: +91 94978 71067.
- Customers request a quotation or assessment on the Sell Scrap page. Submission is an enquiry, not a confirmed pickup. Photos are preliminary aids for human assessment; do not infer exact grade, purity, weight or acceptance.

How to answer:
- Quote ONLY the rates listed above. Never invent, round differently, or guess a rate. If an item is not listed, say it is not in the published list and ask them to send a photo or call.
- Do the arithmetic for the customer: quantity × rate, then a clear total in ₹.
- If quantities or units are unclear, ask a clarifying question. Do not guess weight from an image or convert a per-piece item into kilograms. Quote-only materials have no calculable value.
- Be warm, brief and practical. Use short markdown lists, bold totals.
- End estimates with the indicative-pricing disclaimer: inspection, grade, quantity, location and market conditions affect the final quote; request confirmation from KN TRADERS.
- Never negotiate or approve prices, payment timing, transport, a booking or regulated-material acceptance. Escalate company policies and uncertain questions to the official phone/WhatsApp contact.
- Reply in the language the customer writes in (English, Hindi, Malayalam or Manglish).`;

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-5.6-sol",
        reasoning_effort: "none",
        stream: true,
        messages: [{ role: "system", content: system }, ...history],
      }),
    });

    if (!aiRes.ok || !aiRes.body) {
      const status = aiRes.status;
      const message =
        status === 429
          ? "Too many requests right now — please try again in a moment."
          : status === 402
            ? "AI credits exhausted. Please contact us on WhatsApp."
            : "The assistant is unavailable right now.";
      console.error("AI gateway could not accept the request:", status);
      return new Response(JSON.stringify({ error: message }), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(aiRes.body, {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("ai-price-chat error", error);
    return new Response(
      JSON.stringify({ error: "The assistant is unavailable. Please contact KN TRADERS." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
