import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.81.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow",
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Old emailed action links must not bypass the workspace request workflow.
  if (Deno.env.get("LEGACY_BOOKING_NOTIFICATIONS_ENABLED") !== "true") {
    return new Response(generateHtmlResponse("warning", "Action Link Retired", "Use your workspace dashboard to manage this request."), {
      status: 410,
      headers: { ...corsHeaders, "Content-Type": "text/html" },
    });
  }

  try {
    const url = new URL(req.url);
    let token = url.searchParams.get("token");
    if (!token && req.method === 'POST') {
      const form = await req.formData();
      const submittedToken = form.get('token');
      token = typeof submittedToken === 'string' ? submittedToken : null;
    }

    // Token is required for security
    if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
      console.error("No token provided");
      return new Response(generateHtmlResponse("error", "Invalid Request", "A valid action token is required."), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "text/html" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Validate token and get booking info
    const { data: tokenData, error: tokenError } = await supabase
      .from("booking_action_tokens")
      .select("booking_id, action, used_at, expires_at")
      .eq("token", token)
      .single();

    if (tokenError || !tokenData) {
      console.error("Invalid token:", tokenError);
      return new Response(generateHtmlResponse("error", "Invalid Token", "This action link is invalid or has expired."), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "text/html" },
      });
    }

    // Check if token was already used
    if (tokenData.used_at) {
      console.log("Token already used");
      return new Response(generateHtmlResponse("warning", "Already Processed", "This booking action has already been processed."), {
        status: 410,
        headers: { ...corsHeaders, "Content-Type": "text/html" },
      });
    }

    // Check if token has expired
    if (new Date(tokenData.expires_at) < new Date()) {
      console.error("Token expired");
      return new Response(generateHtmlResponse("error", "Link Expired", "This action link has expired. Please use the admin dashboard to manage this booking."), {
        status: 410,
        headers: { ...corsHeaders, "Content-Type": "text/html" },
      });
    }

    const bookingId = tokenData.booking_id;
    const newStatus = tokenData.action;
    if (!['accepted','declined'].includes(newStatus)) return new Response(generateHtmlResponse('error','Invalid Action','This action is unavailable.'),{status:400,headers:{...corsHeaders,'Content-Type':'text/html'}});

    if (req.method !== 'POST') {
      return new Response(generateConfirmationHtml(token, newStatus), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "text/html" },
      });
    }

    // Only pending bookings can be decided via email links
    const { data: current } = await supabase
      .from("bookings").select("status").eq("id", bookingId).maybeSingle();
    if (!current || current.status !== "pending") {
      await supabase.from("booking_action_tokens").update({ used_at: new Date().toISOString() }).eq("booking_id", bookingId).is("used_at", null);
      return new Response(generateHtmlResponse("warning", "Already Processed", "This booking has already been decided. Use the admin dashboard to make changes."), {
        status: 410,
        headers: { ...corsHeaders, "Content-Type": "text/html" },
      });
    }

    // Update booking status
    const { data: booking, error: updateError } = await supabase
      .from("bookings")
      .update({ status: newStatus })
      .eq("id", bookingId)
      .eq("status", "pending")
      .select()
      .single();

    if (updateError) {
      console.error("Error updating booking:", updateError);
      return new Response(generateHtmlResponse("error", "Update Failed", "Failed to update the booking status. Please try again later."), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "text/html" },
      });
    }

    // Conditional pending-status update allows only one decision. Consume links after saving.
    const {error:consumeError}=await supabase.from("booking_action_tokens").update({used_at:new Date().toISOString()}).eq("booking_id",bookingId).is("used_at",null);
    if(consumeError)console.error("Action-token cleanup requires retry; booking decision is already saved.");
    let emailAccepted=false;

    // Send customer notification (internal call - no auth needed as we're using service role)
    if (booking.email) {
      const { data: delivery, error: emailError } = await supabase.functions.invoke("send-customer-notification", {
        body: { booking, status: newStatus },
      });

      emailAccepted = !emailError && delivery?.accepted === true;
    }

    // Return success HTML response
    const statusText = newStatus === 'accepted' ? 'Accepted' : 'Declined';
    return new Response(
      generateHtmlResponse(
        "success", 
        `Booking ${statusText}`, 
        `The booking has been successfully ${newStatus}.${emailAccepted ? ' The email provider accepted the notification; delivery is not yet confirmed.' : booking.email ? ' Email notification was not confirmed. Retry from the admin record.' : ''}`
      ),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "text/html" },
      }
    );
  } catch (error: any) {
    console.error("Error in update-booking-status:", error);
    return new Response(
      generateHtmlResponse("error", "Error", "An unexpected error occurred. Please try again later."),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "text/html" },
      }
    );
  }
};

function generateHtmlResponse(type: "success" | "error" | "warning", title: string, message: string): string {
  const colors = {
    success: { bg: "#10b981", icon: "✓" },
    error: { bg: "#ef4444", icon: "✗" },
    warning: { bg: "#f59e0b", icon: "!" }
  };
  
  const { bg, icon } = colors[type];
  
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <title>${title}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
        <style>
          body {
            font-family: Arial, sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            margin: 0;
            background-color: #f3f4f6;
          }
          .container {
            background: white;
            padding: 2rem;
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            text-align: center;
            max-width: 500px;
            margin: 1rem;
          }
          .icon {
            color: ${bg};
            font-size: 48px;
            margin-bottom: 1rem;
            width: 80px;
            height: 80px;
            border-radius: 50%;
            background-color: ${bg}20;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 1rem;
          }
          h1 {
            color: #1f2937;
            margin-bottom: 0.5rem;
          }
          p {
            color: #6b7280;
            line-height: 1.6;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="icon">${icon}</div>
          <h1>${title}</h1>
          <p>${message}</p>
        </div>
      </body>
    </html>
  `;
}

function generateConfirmationHtml(token: string, action: string): string {
  const safeAction = action === 'accepted' ? 'Accept' : 'Decline';
  const color = action === 'accepted' ? '#10b981' : '#ef4444';
  return `<!DOCTYPE html><html><head><title>Confirm ${safeAction}</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font-family:Arial,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#f3f4f6}.card{background:#fff;padding:2rem;border-radius:8px;box-shadow:0 4px 18px rgba(0,0,0,.12);max-width:440px;margin:1rem;text-align:center}button{min-height:48px;width:100%;border:0;border-radius:6px;background:${color};color:#fff;font-size:1rem;font-weight:700;padding:.75rem 1rem}p{color:#6b7280;line-height:1.5}</style></head><body><main class="card"><h1>${safeAction} pickup?</h1><p>This action will update the request and attempt a configured email notification. It cannot be undone from this link.</p><form method="post"><input type="hidden" name="token" value="${token}"><button type="submit">Confirm ${safeAction}</button></form></main></body></html>`;
}

serve(handler);
