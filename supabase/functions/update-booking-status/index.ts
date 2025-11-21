import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.81.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const bookingId = url.searchParams.get("id");
    const newStatus = url.searchParams.get("status");

    if (!bookingId || !newStatus) {
      return new Response("Missing booking ID or status", { status: 400, headers: corsHeaders });
    }

    if (!["accepted", "declined"].includes(newStatus)) {
      return new Response("Invalid status. Must be 'accepted' or 'declined'", { status: 400, headers: corsHeaders });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Update booking status
    const { data: booking, error: updateError } = await supabase
      .from("bookings")
      .update({ status: newStatus })
      .eq("id", bookingId)
      .select()
      .single();

    if (updateError) {
      console.error("Error updating booking:", updateError);
      return new Response("Failed to update booking", { status: 500, headers: corsHeaders });
    }

    console.log("Booking status updated:", booking);

    // Send customer notification
    if (booking.email) {
      const { error: emailError } = await supabase.functions.invoke("send-customer-notification", {
        body: { booking, status: newStatus },
      });

      if (emailError) {
        console.error("Error sending customer notification:", emailError);
      }
    }

    // Return HTML response
    return new Response(
      `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Booking ${newStatus === 'accepted' ? 'Accepted' : 'Declined'}</title>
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
            }
            .success {
              color: #10b981;
              font-size: 48px;
              margin-bottom: 1rem;
            }
            h1 {
              color: #1f2937;
              margin-bottom: 0.5rem;
            }
            p {
              color: #6b7280;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="success">✓</div>
            <h1>Booking ${newStatus === 'accepted' ? 'Accepted' : 'Declined'}</h1>
            <p>The booking has been successfully ${newStatus}.${booking.email ? ' The customer has been notified via email.' : ''}</p>
          </div>
        </body>
      </html>
      `,
      {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "text/html",
        },
      }
    );
  } catch (error: any) {
    console.error("Error in update-booking-status:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
