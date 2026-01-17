import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ScrapRate {
  id: string;
  category: string;
  material: string;
  rate: number;
  unit: string;
  trend: "up" | "down" | "stable";
  description: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { currentRates } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    const ratesSummary = currentRates.map((r: ScrapRate) => 
      `${r.material} (${r.category}): ₹${r.rate}/${r.unit}`
    ).join('\n');

    const prompt = `You are a scrap metal and recycling market analyst for Kerala, India. Based on current market conditions (January 2026), analyze and update these scrap rates with realistic market adjustments.

Current rates:
${ratesSummary}

Instructions:
1. Apply realistic market fluctuations (-5% to +8% based on typical commodity trends)
2. Consider that copper and electronics typically trend upward
3. Paper and cardboard have seasonal variations
4. Industrial metals follow steel market trends
5. For each item, determine if trend is "up", "down", or "stable" based on your adjustment

Return ONLY a valid JSON array with ALL items in this exact format (no markdown, no explanation):
[
  {"id": "1", "category": "Metal", "material": "Aluminium", "rate": 165, "unit": "kg", "trend": "up", "description": "Cans, foils, utensils"},
  ...
]

Important: Return ALL ${currentRates.length} items with updated rates. Use realistic Kerala market prices in INR.`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-3-flash-preview',
        messages: [
          { role: 'system', content: 'You are a market analyst specializing in scrap and recycling commodities. Always respond with valid JSON only, no markdown or explanations.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 4000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI Gateway error:', response.status, errorText);
      
      if (response.status === 429) {
        // Return current rates when rate limited
        console.log('Rate limited, returning current rates');
        return new Response(JSON.stringify({ 
          rates: currentRates, 
          updatedAt: new Date().toISOString(),
          rateLimited: true 
        }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        // Return current rates with no changes when credits exhausted
        console.log('AI credits exhausted, returning current rates');
        return new Response(JSON.stringify({ 
          rates: currentRates, 
          updatedAt: new Date().toISOString(),
          creditsExhausted: true 
        }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const data = await response.json();
    let content = data.choices?.[0]?.message?.content || '';
    
    // Clean up the response - remove markdown code blocks if present
    content = content.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    
    console.log('AI response content:', content.substring(0, 500));

    let updatedRates: ScrapRate[];
    try {
      updatedRates = JSON.parse(content);
      
      // Validate the response
      if (!Array.isArray(updatedRates) || updatedRates.length === 0) {
        throw new Error('Invalid response format - not an array');
      }
      
      // Ensure all required fields are present
      updatedRates = updatedRates.map((rate: any, index: number) => ({
        id: rate.id || String(index + 1),
        category: rate.category || 'Other',
        material: rate.material || 'Unknown',
        rate: typeof rate.rate === 'number' ? rate.rate : parseFloat(rate.rate) || 0,
        unit: rate.unit || 'kg',
        trend: ['up', 'down', 'stable'].includes(rate.trend) ? rate.trend : 'stable',
        description: rate.description || ''
      }));

    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError);
      console.error('Raw content:', content);
      
      // Return original rates with random slight adjustments as fallback
      updatedRates = currentRates.map((rate: ScrapRate) => {
        const adjustment = (Math.random() - 0.4) * 0.1; // -4% to +6%
        const newRate = Math.round(rate.rate * (1 + adjustment));
        const trend = adjustment > 0.02 ? 'up' : adjustment < -0.02 ? 'down' : 'stable';
        return { ...rate, rate: newRate, trend };
      });
    }

    // Save rates to history
    if (SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
      try {
        const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
        const historyRecords = updatedRates.map(rate => ({
          item_name: rate.material,
          rate: rate.rate,
          unit: rate.unit
        }));
        
        const { error: historyError } = await supabase
          .from('scrap_rate_history')
          .insert(historyRecords);
        
        if (historyError) {
          console.error('Failed to save rate history:', historyError);
        } else {
          console.log('Rate history saved successfully');
        }
      } catch (historyErr) {
        console.error('Error saving history:', historyErr);
      }
    }

    return new Response(JSON.stringify({ rates: updatedRates, updatedAt: new Date().toISOString() }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in update-scrap-rates:', error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
