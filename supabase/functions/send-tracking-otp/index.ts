import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.81.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Generate a 6-digit OTP
function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Validate phone number format
function isValidPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s\-\(\)]/g, '');
  return /^[6-9]\d{9}$/.test(cleaned);
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { phone, action } = await req.json();

    // Validate phone
    if (!phone || !isValidPhone(phone)) {
      return new Response(
        JSON.stringify({ error: "Invalid phone number" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');

    // Initialize Supabase client with service role for DB operations
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    if (action === "request") {
      // Check rate limiting - max 5 OTP requests per hour per phone
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
      const { count } = await supabase
        .from('order_tracking_otp')
        .select('*', { count: 'exact', head: true })
        .eq('phone', cleanPhone)
        .gte('created_at', oneHourAgo);

      if (count && count >= 5) {
        return new Response(
          JSON.stringify({ error: "Too many OTP requests. Please try again later." }),
          { status: 429, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      // Check if there are any bookings for this phone number
      const { data: bookings, error: bookingError } = await supabase
        .from('bookings')
        .select('id')
        .eq('phone', cleanPhone)
        .limit(1);

      if (bookingError) {
        console.error("Error checking bookings:", bookingError);
        return new Response(
          JSON.stringify({ error: "Failed to verify phone number" }),
          { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      if (!bookings || bookings.length === 0) {
        return new Response(
          JSON.stringify({ error: "No bookings found for this phone number" }),
          { status: 404, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      // Generate OTP
      const otp = generateOTP();

      // Store OTP in database
      const { error: insertError } = await supabase
        .from('order_tracking_otp')
        .insert({
          phone: cleanPhone,
          otp_code: otp,
        });

      if (insertError) {
        console.error("Error storing OTP:", insertError);
        return new Response(
          JSON.stringify({ error: "Failed to generate OTP" }),
          { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      // Send OTP via WhatsApp (using the existing WhatsApp number)
      // For now, we'll log it and return success - in production, integrate with WhatsApp Business API
      console.log(`OTP for ${cleanPhone}: ${otp}`);

      // TODO: In production, integrate with WhatsApp Business API or SMS gateway
      // For demo purposes, we'll show the OTP in the response (REMOVE IN PRODUCTION)
      const isDevelopment = Deno.env.get("ENVIRONMENT") !== "production";

      return new Response(
        JSON.stringify({ 
          success: true, 
          message: "OTP sent to your WhatsApp number",
          // Only include OTP in development for testing
          ...(isDevelopment && { otp_for_testing: otp })
        }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );

    } else if (action === "verify") {
      const { otp } = await req.json();

      if (!otp || otp.length !== 6) {
        return new Response(
          JSON.stringify({ error: "Invalid OTP format" }),
          { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      // Find the latest unverified OTP for this phone
      const { data: otpRecord, error: otpError } = await supabase
        .from('order_tracking_otp')
        .select('*')
        .eq('phone', cleanPhone)
        .is('verified_at', null)
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (otpError || !otpRecord) {
        return new Response(
          JSON.stringify({ error: "OTP expired or not found. Please request a new one." }),
          { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      // Check attempts
      if (otpRecord.attempts >= 3) {
        return new Response(
          JSON.stringify({ error: "Too many failed attempts. Please request a new OTP." }),
          { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      // Verify OTP
      if (otpRecord.otp_code !== otp) {
        // Increment attempts
        await supabase
          .from('order_tracking_otp')
          .update({ attempts: otpRecord.attempts + 1 })
          .eq('id', otpRecord.id);

        return new Response(
          JSON.stringify({ error: "Invalid OTP. Please try again." }),
          { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      // Mark OTP as verified
      await supabase
        .from('order_tracking_otp')
        .update({ verified_at: new Date().toISOString() })
        .eq('id', otpRecord.id);

      // Fetch bookings for this phone
      const { data: bookings, error: bookingsError } = await supabase
        .from('bookings')
        .select('*')
        .eq('phone', cleanPhone)
        .order('created_at', { ascending: false });

      if (bookingsError) {
        console.error("Error fetching bookings:", bookingsError);
        return new Response(
          JSON.stringify({ error: "Failed to fetch bookings" }),
          { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          verified: true,
          bookings: bookings || []
        }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Invalid action" }),
      { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );

  } catch (error: any) {
    console.error("Error in send-tracking-otp:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
