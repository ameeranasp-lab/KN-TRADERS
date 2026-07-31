import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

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

    const { data: rates } = await supabase
      .from("live_scrap_rates")
      .select("category, material, rate, unit, description")
      .order("sort_order");

    const rateTable = (rates ?? [])
      .map((r) => `- ${r.material} (${r.category}): ₹${r.rate} per ${r.unit} — ${r.description}`)
      .join("\n");

    const system = `You are the KN TRADERS scrap pricing assistant. KN TRADERS buys scrap in Pattambi, Palakkad, Kerala, India.

TODAY'S OFFICIAL BUYING RATES (the only rates you may quote):
${rateTable}

Business facts:
- Free doorstep pickup within 5 km of Pattambi. Beyond that, ₹10 per extra km.
- Phone / WhatsApp: +91 94978 71067.
- Customers book a pickup on the Sell Scrap page; they can also send photos of their scrap for an AI estimate.

How to answer:
- Quote ONLY the rates listed above. Never invent, round differently, or guess a rate. If an item is not listed, say it is not in the published list and ask them to send a photo or call.
- Do the arithmetic for the customer: quantity × rate, then a clear total in ₹.
- If quantities are vague, ask one short clarifying question, then estimate a range.
- Be warm, brief and practical. Use short markdown lists, bold totals.
- Always end value estimates with a gentle nudge to "Sell Now" and book a free pickup.
- Never promise prices higher than the listed rates and never negotiate above them.
- Reply in the language the customer writes in (English, Malayalam or Manglish).`;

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
      console.error("AI gateway error", status, await aiRes.text().catch(() => ""));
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
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
