import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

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
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { booking, status }: CustomerNotification = await req.json();

    if (!booking.email) {
      console.log("No email address provided for customer");
      return new Response(JSON.stringify({ message: "No email address" }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const statusColor = status === "accepted" ? "#10b981" : "#ef4444";
    const statusText = status === "accepted" ? "ACCEPTED" : "DECLINED";
    const statusMessage = status === "accepted" 
      ? "Great news! Your scrap pickup booking has been accepted. Our team will contact you soon to confirm the pickup details."
      : "We regret to inform you that we cannot proceed with your scrap pickup booking at this time. Please contact us if you have any questions.";

    const scrapItemsHtml = booking.scrap_items
      .map(
        (item: any) => `
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd;">${item.category || 'N/A'}</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${item.weight || 0} kg</td>
          <td style="padding: 8px; border: 1px solid #ddd;">₹${item.rate || 0}/kg</td>
          <td style="padding: 8px; border: 1px solid #ddd;">₹${((item.weight || 0) * (item.rate || 0)).toFixed(2)}</td>
        </tr>
      `
      )
      .join("");

    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff;">
        <div style="background-color: #2563eb; padding: 20px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0;">Kerala Scrap App</h1>
        </div>
        
        <div style="padding: 30px;">
          <div style="background-color: ${statusColor}; color: white; padding: 20px; border-radius: 8px; margin-bottom: 30px; text-align: center;">
            <h2 style="margin: 0; font-size: 24px;">Your Booking Has Been ${statusText}</h2>
          </div>
          
          <p style="font-size: 16px; line-height: 1.6; color: #333333;">${statusMessage}</p>
          
          <h3 style="color: #2563eb; margin-top: 30px; margin-bottom: 15px;">Booking Details</h3>
          
          <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <p style="margin: 5px 0;"><strong>Name:</strong> ${booking.name}</p>
            <p style="margin: 5px 0;"><strong>Phone:</strong> ${booking.phone}</p>
            <p style="margin: 5px 0;"><strong>Address:</strong> ${booking.address}</p>
            ${booking.city ? `<p style="margin: 5px 0;"><strong>City:</strong> ${booking.city}</p>` : ''}
            ${booking.state ? `<p style="margin: 5px 0;"><strong>State:</strong> ${booking.state}</p>` : ''}
            ${booking.pincode ? `<p style="margin: 5px 0;"><strong>Pincode:</strong> ${booking.pincode}</p>` : ''}
          </div>
          
          <h3 style="color: #2563eb; margin-top: 30px; margin-bottom: 15px;">Pickup Schedule</h3>
          <p style="margin: 5px 0;"><strong>Date:</strong> ${new Date(booking.preferred_date).toLocaleDateString()}</p>
          <p style="margin: 5px 0;"><strong>Time:</strong> ${booking.preferred_time}</p>
          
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
            <p style="font-size: 14px; margin-top: 10px;">Thank you for choosing Kerala Scrap App</p>
          </div>
        </div>
      </div>
    `;

    const emailResponse = await resend.emails.send({
      from: "Kerala Scrap App <onboarding@resend.dev>",
      to: [booking.email],
      subject: `Your Scrap Pickup Booking Has Been ${statusText}`,
      html: emailHtml,
    });

    console.log("Customer notification sent successfully:", emailResponse);

    return new Response(JSON.stringify(emailResponse), {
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
