import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Live AI-managed buying rates (single source of truth: live_scrap_rates table)
async function loadRates() {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { data, error } = await supabase
    .from('live_scrap_rates')
    .select('category, material, rate, unit')
    .order('sort_order');
  if (error || !data?.length) throw new Error('Could not load current rates');

  const map: Record<string, Record<string, number>> = {};
  for (const r of data) {
    map[r.category] ??= {};
    map[r.category][r.material] = Number(r.rate);
  }
  return { map, list: data };
}


serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageUrl } = await req.json();

    if (!imageUrl || typeof imageUrl !== 'string') {
      return new Response(
        JSON.stringify({ error: 'Image URL is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Only accept signed URLs from our own Supabase scrap-photos bucket
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const expectedPrefix = `${supabaseUrl}/storage/v1/object/sign/scrap-photos/`;
    if (!supabaseUrl || !imageUrl.startsWith(expectedPrefix) || !imageUrl.includes('token=')) {
      console.warn('Rejected non-Supabase imageUrl');
      return new Response(
        JSON.stringify({ error: 'Invalid image URL' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      console.error('LOVABLE_API_KEY is not configured');
      return new Response(
        JSON.stringify({ error: 'AI service not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Analyzing scrap photo:', imageUrl.substring(0, 100) + '...');

    const { map: scrapRates, list: rateList } = await loadRates();
    const catalogue = Object.entries(scrapRates)
      .map(([cat, items]) =>
        `- ${cat}: ${Object.entries(items).map(([m, r]) => `${m} (₹${r}/${rateList.find((x) => x.material === m)?.unit ?? 'kg'})`).join(', ')}`,
      )
      .join('\n');

    // Call Lovable AI with vision capability
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'openai/gpt-5.6-sol',
        reasoning_effort: 'none',
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: `You are an expert scrap material analyzer for KN Traders, a scrap collection service in Pattambi, Kerala, India.
Analyze images of scrap materials and provide accurate identification and weight estimation.

Available categories, materials and today's buying rates (use these material names EXACTLY):
${catalogue}

When analyzing, consider:
1. Visual cues for material type (color, texture, shape)
2. Common household/industrial items and their typical weights
3. Quantity visible in the image
4. Condition of the materials

Be conservative with weight estimates — never overstate quantity. For per-piece items (phones, laptops) set estimatedWeight to the number of pieces.


When analyzing, consider:
1. Visual cues for material type (color, texture, shape)
2. Common household/industrial items and their typical weights
3. Quantity visible in the image
4. Condition of the materials

Always respond with a valid JSON object containing:
{
  "items": [
    {
      "category": "Category name",
      "material": "Specific material type",
      "estimatedWeight": number (in kg),
      "confidence": "high" | "medium" | "low",
      "description": "Brief description of what you see"
    }
  ],
  "overallDescription": "Overall assessment of the scrap materials",
  "tips": "Any tips for the customer about preparing the materials"
}`
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Analyze this scrap material image and identify the materials, estimate their weights, and provide pricing information. Return ONLY valid JSON.'
              },
              {
                type: 'image_url',
                image_url: {
                  url: imageUrl
                }
              }
            ]
          }
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again in a moment.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'AI service credits exhausted.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      const errorText = await response.text();
      console.error('AI gateway error:', response.status, errorText);
      return new Response(
        JSON.stringify({ error: 'Failed to analyze image' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    const aiResponse = data.choices?.[0]?.message?.content;

    if (!aiResponse) {
      console.error('No response from AI');
      return new Response(
        JSON.stringify({ error: 'No analysis result' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('AI response:', aiResponse);

    // Parse AI response (it should be JSON)
    let analysisResult;
    try {
      // Clean the response - remove markdown code blocks if present
      let cleanedResponse = aiResponse.trim();
      if (cleanedResponse.startsWith('```json')) {
        cleanedResponse = cleanedResponse.slice(7);
      } else if (cleanedResponse.startsWith('```')) {
        cleanedResponse = cleanedResponse.slice(3);
      }
      if (cleanedResponse.endsWith('```')) {
        cleanedResponse = cleanedResponse.slice(0, -3);
      }
      analysisResult = JSON.parse(cleanedResponse.trim());
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError);
      // Provide a fallback response
      analysisResult = {
        items: [],
        overallDescription: 'Unable to analyze the image. Please ensure the photo clearly shows the scrap materials.',
        tips: 'Try taking the photo in good lighting with materials clearly visible.'
      };
    }

    // Calculate estimated prices for each item
    const itemsWithPrices = (analysisResult.items || []).map((item: any) => {
      const categoryRates = scrapRates[item.category];
      const rate = categoryRates?.[item.material] || categoryRates?.["Mixed " + item.category] || 25;
      const estimatedPrice = Math.round(rate * (item.estimatedWeight || 0));
      
      return {
        ...item,
        ratePerKg: rate,
        estimatedPrice
      };
    });

    const totalEstimate = itemsWithPrices.reduce((sum: number, item: any) => sum + (item.estimatedPrice || 0), 0);

    const result = {
      items: itemsWithPrices,
      totalEstimate,
      overallDescription: analysisResult.overallDescription,
      tips: analysisResult.tips,
      analyzedAt: new Date().toISOString()
    };

    console.log('Analysis result:', JSON.stringify(result));

    return new Response(
      JSON.stringify(result),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in analyze-scrap-photo:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
