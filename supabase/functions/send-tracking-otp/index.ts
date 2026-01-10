import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.81.1";
import { Resend } from "npm:resend@2.0.0";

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

// Validate email format
function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Parse body once and extract all fields
    const body = await req.json();
    const { phone, email, action, otp, method = 'phone' } = body;

    // Determine identifier based on method
    const identifier = method === 'email' ? email : phone;
    const identifierType = method === 'email' ? 'email' : 'phone';

    // Validate identifier based on method
    if (method === 'email') {
      if (!email || !isValidEmail(email)) {
        return new Response(
          JSON.stringify({ error: "Invalid email address" }),
          { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }
    } else {
      if (!phone || !isValidPhone(phone)) {
        return new Response(
          JSON.stringify({ error: "Invalid phone number" }),
          { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }
    }

    const cleanPhone = phone ? phone.replace(/[\s\-\(\)]/g, '') : null;
    const cleanEmail = email ? email.toLowerCase().trim() : null;

    // Initialize Supabase client with service role for DB operations
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    if (action === "request") {
      // For phone-based OTP
      if (method === 'phone') {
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
        const otpCode = generateOTP();

        // Store OTP in database
        const { error: insertError } = await supabase
          .from('order_tracking_otp')
          .insert({
            phone: cleanPhone,
            otp_code: otpCode,
          });

        if (insertError) {
          console.error("Error storing OTP:", insertError);
          return new Response(
            JSON.stringify({ error: "Failed to generate OTP" }),
            { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
          );
        }

        console.log(`OTP for ${cleanPhone}: ${otpCode}`);

        const isDevelopment = Deno.env.get("ENVIRONMENT") !== "production";

        return new Response(
          JSON.stringify({ 
            success: true, 
            message: "OTP sent to your phone",
            ...(isDevelopment && { otp_for_testing: otpCode })
          }),
          { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      } 
      // For email-based OTP
      else if (method === 'email') {
        // Check rate limiting - max 5 OTP requests per hour per email
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
        const { count } = await supabase
          .from('order_tracking_otp')
          .select('*', { count: 'exact', head: true })
          .eq('phone', cleanEmail) // Using phone column for email too (storing identifier)
          .gte('created_at', oneHourAgo);

        if (count && count >= 5) {
          return new Response(
            JSON.stringify({ error: "Too many OTP requests. Please try again later." }),
            { status: 429, headers: { "Content-Type": "application/json", ...corsHeaders } }
          );
        }

        // Check if there are any bookings for this email
        const { data: bookings, error: bookingError } = await supabase
          .from('bookings')
          .select('id')
          .eq('email', cleanEmail)
          .limit(1);

        if (bookingError) {
          console.error("Error checking bookings:", bookingError);
          return new Response(
            JSON.stringify({ error: "Failed to verify email" }),
            { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
          );
        }

        if (!bookings || bookings.length === 0) {
          return new Response(
            JSON.stringify({ error: "No bookings found for this email address" }),
            { status: 404, headers: { "Content-Type": "application/json", ...corsHeaders } }
          );
        }

        // Generate OTP
        const otpCode = generateOTP();

        // Store OTP in database (using phone column for identifier)
        const { error: insertError } = await supabase
          .from('order_tracking_otp')
          .insert({
            phone: cleanEmail, // Storing email in phone column
            otp_code: otpCode,
          });

        if (insertError) {
          console.error("Error storing OTP:", insertError);
          return new Response(
            JSON.stringify({ error: "Failed to generate OTP" }),
            { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
          );
        }

        // Send OTP via email using Resend
        const resendApiKey = Deno.env.get("RESEND_API_KEY");
        if (resendApiKey) {
          try {
            const resend = new Resend(resendApiKey);
            await resend.emails.send({
              from: "KN Traders <onboarding@resend.dev>",
              to: [cleanEmail!],
              subject: "Your OTP for Order Tracking - KN Traders",
              html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                  <h1 style="color: #22c55e; text-align: center;">KN Traders</h1>
                  <h2 style="text-align: center;">Order Tracking Verification</h2>
                  <p>Hello,</p>
                  <p>You requested to view your order history. Use the following OTP to verify your identity:</p>
                  <div style="background: #f3f4f6; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
                    <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #22c55e;">${otpCode}</span>
                  </div>
                  <p style="color: #666; font-size: 14px;">This OTP is valid for 10 minutes. Do not share it with anyone.</p>
                  <p style="color: #666; font-size: 14px;">If you didn't request this, please ignore this email.</p>
                  <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
                  <p style="color: #999; font-size: 12px; text-align: center;">
                    © ${new Date().getFullYear()} KN Traders - Best Scrap Buyers in Kerala
                  </p>
                </div>
              `,
            });
            console.log(`Email OTP sent to ${cleanEmail}: ${otpCode}`);
          } catch (emailError) {
            console.error("Error sending email:", emailError);
            // Continue anyway - OTP is stored, just email failed
          }
        }

        const isDevelopment = Deno.env.get("ENVIRONMENT") !== "production";

        return new Response(
          JSON.stringify({ 
            success: true, 
            message: "OTP sent to your email",
            ...(isDevelopment && { otp_for_testing: otpCode })
          }),
          { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

    } else if (action === "verify") {
      if (!otp || otp.length !== 6) {
        return new Response(
          JSON.stringify({ error: "Invalid OTP format" }),
          { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      // Determine which identifier to use
      const lookupIdentifier = method === 'email' ? cleanEmail : cleanPhone;

      // Find the latest unverified OTP for this identifier
      const { data: otpRecord, error: otpError } = await supabase
        .from('order_tracking_otp')
        .select('*')
        .eq('phone', lookupIdentifier) // phone column stores both phone and email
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

      // Fetch bookings based on method
      let bookingsQuery;
      if (method === 'email') {
        bookingsQuery = supabase
          .from('bookings')
          .select('*')
          .eq('email', cleanEmail)
          .order('created_at', { ascending: false });
      } else {
        bookingsQuery = supabase
          .from('bookings')
          .select('*')
          .eq('phone', cleanPhone)
          .order('created_at', { ascending: false });
      }

      const { data: bookings, error: bookingsError } = await bookingsQuery;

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
