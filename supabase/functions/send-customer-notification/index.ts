import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.81.1";
import { Resend } from "npm:resend@2.0.0";
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));


interface CustomerNotification {
  booking: {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    pincode?: string;
    city?: string;
    state?: string;
    preferred_date: string;
    preferred_time: string;
    scrap_items: any[];
    total_estimate: number;
    status: string;
  };
  status: string;
  customMessage?: string;
}

// Sanitize HTML to prevent XSS attacks
function escapeHtml(text: string): string {
  if (!text) return '';
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return String(text).replace(/[&<>"']/g, (m) => map[m]);
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Verify the request is coming from an authenticated source (service role or admin)
    const authHeader = req.headers.get("authorization");
    
    // Initialize Supabase client
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Check if this is an internal call (from another edge function using service role)
    // or if the user is authenticated as admin
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.replace("Bearer ", "");
      
      // If it's not the service role key, verify it's an admin user
      const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
      if (token !== serviceRoleKey) {
        // Create a client with the user's token to verify their identity
        const userSupabase = createClient(
          Deno.env.get("SUPABASE_URL") ?? "",
          Deno.env.get("SUPABASE_ANON_KEY") ?? "",
          {
            global: {
              headers: { Authorization: authHeader }
            }
          }
        );

        const { data: { user }, error: authError } = await userSupabase.auth.getUser();
        
        if (authError || !user) {
          console.error("Authentication failed:", authError);
          return new Response(JSON.stringify({ error: "Unauthorized" }), {
            status: 401,
            headers: { "Content-Type": "application/json", ...corsHeaders },
          });
        }

        // Check if user is admin
        const { data: isAdmin, error: roleError } = await supabase.from('user_roles').select('user_id').eq('user_id', user.id).eq('role', 'admin').maybeSingle();
        
        if (roleError || !isAdmin) {
          console.error("User is not an admin:", user.id);
          return new Response(JSON.stringify({ error: "Forbidden - Admin access required" }), {
            status: 403,
            headers: { "Content-Type": "application/json", ...corsHeaders },
          });
        }
      }
      // If token matches service role key, this is an internal call - allow it
    } else {
      // No auth header - reject the request
      console.error("No authorization header provided");
      return new Response(JSON.stringify({ error: "Unauthorized - Authentication required" }), {
        status: 401,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const { booking, status, customMessage }: CustomerNotification = await req.json();
    if (!booking?.id || !['accepted', 'declined'].includes(status)) {
      return new Response(JSON.stringify({ error: 'A booking and valid decision are required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    if (!booking.email) {
      console.log("No email address provided for customer");
      return new Response(JSON.stringify({ message: "No email address" }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Sanitize booking data
    const sanitizedBooking = {
      ...booking,
      name: escapeHtml(booking.name),
      email: escapeHtml(booking.email),
      phone: escapeHtml(booking.phone),
      address: escapeHtml(booking.address),
      city: escapeHtml(booking.city || ''),
      state: escapeHtml(booking.state || ''),
      pincode: escapeHtml(booking.pincode || ''),
    };

    const statusColor = status === "accepted" ? "#10b981" : "#ef4444";
    const statusText = status === "accepted" ? "ACCEPTED" : "DECLINED";
    const defaultMessage = status === "accepted" 
      ? "Great news! Your scrap pickup booking has been accepted. Our team will contact you soon to confirm the pickup details."
      : "We regret to inform you that we cannot proceed with your scrap pickup booking at this time. Please contact us if you have any questions.";

    const trimmedCustom = typeof customMessage === "string" ? customMessage.trim().slice(0, 1200) : "";
    const statusMessage = (trimmedCustom ? escapeHtml(trimmedCustom) : defaultMessage).replace(/\n/g, "<br />");

    const scrapItemsHtml = booking.scrap_items
      .map(
        (item: any) => `
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(item.category || 'N/A')}</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${Number(item.weight) || 0} kg</td>
          <td style="padding: 8px; border: 1px solid #ddd;">₹${Number(item.rate) || 0}/kg</td>
          <td style="padding: 8px; border: 1px solid #ddd;">₹${((Number(item.weight) || 0) * (Number(item.rate) || 0)).toFixed(2)}</td>
        </tr>
      `
      )
      .join("");

    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff;">
        <div style="background-color: #2563eb; padding: 20px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0;">KN TRADERS</h1>
        </div>
        
        <div style="padding: 30px;">
          <div style="background-color: ${statusColor}; color: white; padding: 20px; border-radius: 8px; margin-bottom: 30px; text-align: center;">
            <h2 style="margin: 0; font-size: 24px;">Your Booking Has Been ${statusText}</h2>
          </div>
          
          <p style="font-size: 16px; line-height: 1.6; color: #333333;">${statusMessage}</p>
          
          <h3 style="color: #2563eb; margin-top: 30px; margin-bottom: 15px;">Booking Details</h3>
          
          <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <p style="margin: 5px 0;"><strong>Name:</strong> ${sanitizedBooking.name}</p>
            <p style="margin: 5px 0;"><strong>Phone:</strong> ${sanitizedBooking.phone}</p>
            <p style="margin: 5px 0;"><strong>Address:</strong> ${sanitizedBooking.address}</p>
            ${sanitizedBooking.city ? `<p style="margin: 5px 0;"><strong>City:</strong> ${sanitizedBooking.city}</p>` : ''}
            ${sanitizedBooking.state ? `<p style="margin: 5px 0;"><strong>State:</strong> ${sanitizedBooking.state}</p>` : ''}
            ${sanitizedBooking.pincode ? `<p style="margin: 5px 0;"><strong>Pincode:</strong> ${sanitizedBooking.pincode}</p>` : ''}
          </div>
          
          <h3 style="color: #2563eb; margin-top: 30px; margin-bottom: 15px;">Pickup Schedule</h3>
          <p style="margin: 5px 0;"><strong>Date:</strong> ${new Date(booking.preferred_date).toLocaleDateString()}</p>
          <p style="margin: 5px 0;"><strong>Time:</strong> ${escapeHtml(booking.preferred_time)}</p>
          
          <h3 style="color: #2563eb; margin-top: 30px; margin-bottom: 15px;">Scrap Items</h3>
          <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            <thead>
              <tr style="background-color: #f3f4f6;">
                <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Category</th>
                <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Weight</th>
                <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Rate</th>
                <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${scrapItemsHtml}
            </tbody>
          </table>
          
          <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px; margin-top: 20px;">
            <h2 style="color: #10b981; margin: 0; text-align: center;">Total Estimate: ₹${booking.total_estimate}</h2>
          </div>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center; color: #6b7280;">
            <p>Need help? Contact us at <a href="tel:+919497871067" style="color: #2563eb;">+91 9497871067</a></p>
            <p style="font-size: 14px; margin-top: 10px;">Thank you for choosing KN TRADERS</p>
          </div>
        </div>
      </div>
    `;

    const emailResponse = await resend.emails.send({
      from: "KN TRADERS <onboarding@resend.dev>",
      to: [booking.email],
      subject: `Your Scrap Pickup Booking Has Been ${statusText}`,
      html: emailHtml,
    });

    if (emailResponse.error) {
      console.error('Customer notification delivery failed:', emailResponse.error.name);
      return new Response(JSON.stringify({ success: false, error: 'Email delivery failed. Contact the customer on WhatsApp.' }), { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error sending customer notification:", error);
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
