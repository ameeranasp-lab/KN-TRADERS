import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.81.1";
import { workmailConfig, sendWorkmail, validEmail, receivedEmail } from "../_shared/workmail.ts";



async function sendPushNotifications(supabase: ReturnType<typeof createClient>, booking: BookingNotification) {
  if (!booking.id) return;
  const lovableApiKey = Deno.env.get('LOVABLE_API_KEY');
  const connectionApiKey = Deno.env.get('FIREBASE_MESSAGING_API_KEY');
  if (!lovableApiKey || !connectionApiKey) return;

  const { data: subscriptions, error } = await supabase
    .from('admin_push_subscriptions')
    .select('id, device_token')
    .eq('is_active', true);
  if (error || !subscriptions?.length) return;

  const path = `/admin/pickup/${booking.id}`;
  await Promise.allSettled(subscriptions.map(async (subscription) => {
    const response = await fetch('https://connector-gateway.lovable.dev/firebase_messaging/v1/projects/_/messages:send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${lovableApiKey}`,
        'X-Connection-Api-Key': connectionApiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: {
          token: subscription.device_token,
          notification: { title: 'New pickup request', body: `${booking.name} • ${booking.preferred_date} • ₹${booking.total_estimate}` },
          data: { path, bookingId: booking.id },
          webpush: { fcm_options: { link: path }, notification: { icon: '/admin-icon-192.png' } },
        },
      }),
    });
    if (!response.ok) {
      const details = await response.text();
      console.error(`FCM send failed [${response.status}]: ${details}`);
      if (response.status === 404 || response.status === 400) {
        await supabase.from('admin_push_subscriptions').update({ is_active: false }).eq('id', subscription.id);
      }
    }
  }));
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface BookingNotification {
  id?: string;
  name: string;
  email?: string;
  phone: string;
  address: string;
  pincode?: string;
  city?: string;
  state?: string;
  preferred_date: string;
  preferred_time: string;
  scrap_items: Array<{ category: string; weight: number; rate: number }>;
  total_estimate: number;
  notes?: string;
  photo_urls?: string[];
  status?: string;
}

// Sanitize HTML to prevent XSS attacks
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

// Validate and sanitize booking data
function sanitizeBooking(booking: BookingNotification): BookingNotification {
  return {
    id: booking.id,
    name: escapeHtml(booking.name.trim().slice(0, 100)),
    email: booking.email ? escapeHtml(booking.email.trim().slice(0, 255)) : undefined,
    phone: escapeHtml(booking.phone.trim().slice(0, 15)),
    address: escapeHtml(booking.address.trim().slice(0, 500)),
    pincode: booking.pincode ? escapeHtml(booking.pincode.trim().slice(0, 10)) : undefined,
    city: booking.city ? escapeHtml(booking.city.trim().slice(0, 100)) : undefined,
    state: booking.state ? escapeHtml(booking.state.trim().slice(0, 100)) : undefined,
    preferred_date: escapeHtml(booking.preferred_date),
    preferred_time: escapeHtml(booking.preferred_time),
    scrap_items: booking.scrap_items.slice(0, 50).map(item => ({
      category: escapeHtml(String(item.category).slice(0, 100)),
      weight: Number(item.weight) || 0,
      rate: Number(item.rate) || 0
    })),
    total_estimate: booking.total_estimate,
    notes: booking.notes ? escapeHtml(booking.notes.trim().slice(0, 1000)) : undefined,
    photo_urls: booking.photo_urls ? booking.photo_urls.slice(0, 10) : undefined,
    status: booking.status ? escapeHtml(booking.status) : 'pending'
  };
}

// Generate a secure random token
function generateSecureToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Require service role authorization — this function is only meant to be
    // invoked internally by the database trigger (notify_new_booking), which
    // calls it with the SUPABASE_SERVICE_ROLE_KEY as a Bearer token.
    const authHeader = req.headers.get("Authorization") || "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    const expected = `Bearer ${serviceRoleKey}`;
    if (!serviceRoleKey || authHeader !== expected) {
      console.warn("Unauthorized call to send-booking-notification");
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const rawBooking: BookingNotification = await req.json();
    
    // Sanitize all input data
    const booking = sanitizeBooking(rawBooking);
    
    console.log('Processing booking notification (sanitized)');

    // Initialize Supabase client to create action tokens and generate signed URLs
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Generate signed URLs for photos (bucket is now private)
    let signedPhotoUrls: string[] = [];
    if (booking.photo_urls && booking.photo_urls.length > 0) {
      for (const url of booking.photo_urls) {
        try {
          // Extract path from URL if it's already a full URL
          let path = url;
          if (url.includes('/storage/v1/object/')) {
            // Extract the path after the bucket name
            const match = url.match(/\/storage\/v1\/object\/(?:public|sign)\/scrap-photos\/(.+?)(?:\?|$)/);
            if (match) {
              path = match[1];
            }
          }
          
          const { data: signedData, error: signError } = await supabase.storage
            .from('scrap-photos')
            .createSignedUrl(path, 86400); // 24 hours for email
          
          if (!signError && signedData) {
            signedPhotoUrls.push(signedData.signedUrl);
          } else {
            console.error('Failed to sign URL:', signError);
          }
        } catch (e) {
          console.error('Error processing photo URL:', e);
        }
      }
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    let acceptUrl = '';
    let declineUrl = '';

    // Only generate tokens for pending bookings with an ID
    if (booking.status === 'pending' && booking.id) {
      // Generate secure tokens for accept/decline actions
      const acceptToken = generateSecureToken();
      const declineToken = generateSecureToken();

      // Store tokens in database
      const { error: tokenError } = await supabase
        .from('booking_action_tokens')
        .insert([
          { booking_id: booking.id, action: 'accepted', token: acceptToken },
          { booking_id: booking.id, action: 'declined', token: declineToken }
        ]);

      if (tokenError) {
        console.error('Error creating action tokens:', tokenError);
        // Continue without tokens - email will still be sent but without quick action buttons
      } else {
        acceptUrl = `${supabaseUrl}/functions/v1/update-booking-status?token=${acceptToken}`;
        declineUrl = `${supabaseUrl}/functions/v1/update-booking-status?token=${declineToken}`;
        console.log('Action tokens created successfully');
      }
    }

    const scrapItemsHtml = booking.scrap_items
      .map(
        (item) => `
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd;">${item.category}</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${item.weight} kg</td>
          <td style="padding: 8px; border: 1px solid #ddd;">₹${item.rate}/kg</td>
          <td style="padding: 8px; border: 1px solid #ddd;">₹${(item.weight * item.rate).toFixed(2)}</td>
        </tr>
      `
      )
      .join("");

    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <img src="https://kntraders.com/kn-traders-logo.png" alt="KN TRADERS" width="180" /><h1 style="color: #2563eb;">New KN TRADERS Scrap Enquiry</h1>
        
        <div style="background-color: ${
          booking.status === 'accepted' ? '#10b981' : 
          booking.status === 'declined' ? '#ef4444' : 
          '#f59e0b'
        }; color: white; padding: 12px; border-radius: 8px; margin: 20px 0; text-align: center;">
          <strong>Status: ${booking.status === 'pending' ? 'PENDING REVIEW' : booking.status.toUpperCase()}</strong>
        </div>
        
        ${booking.status === 'pending' && acceptUrl && declineUrl ? `
        <div style="text-align: center; margin: 30px 0; padding: 20px; background-color: #f3f4f6; border-radius: 8px;">
          <h2 style="margin-bottom: 20px; color: #1f2937;">Quick Actions</h2>
          <a href="${acceptUrl}" style="display: inline-block; margin: 0 10px; padding: 12px 30px; background-color: #10b981; color: white; text-decoration: none; border-radius: 6px; font-weight: bold;">✓ ACCEPT BOOKING</a>
          <a href="${declineUrl}" style="display: inline-block; margin: 0 10px; padding: 12px 30px; background-color: #ef4444; color: white; text-decoration: none; border-radius: 6px; font-weight: bold;">✗ DECLINE BOOKING</a>
        </div>
        ` : ''}
        
        <h2>Customer Details</h2>
        <p><strong>Name:</strong> ${booking.name}</p>
        <p><strong>Phone:</strong> ${booking.phone}</p>
        ${booking.email ? `<p><strong>Email:</strong> ${booking.email}</p>` : ""}
        
        <h2>Pickup Address</h2>
        <p>${booking.address}</p>
        ${booking.pincode ? `<p><strong>Pincode:</strong> ${booking.pincode}</p>` : ""}
        ${booking.city ? `<p><strong>City:</strong> ${booking.city}</p>` : ""}
        ${booking.state ? `<p><strong>State:</strong> ${booking.state}</p>` : ""}
        
        <h2>Requested Schedule — subject to confirmation</h2>
        <p><strong>Date:</strong> ${new Date(booking.preferred_date).toLocaleDateString()}</p>
        <p><strong>Time:</strong> ${booking.preferred_time}</p>
        
        <h2>Scrap Items</h2>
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
        
        ${signedPhotoUrls.length > 0 ? `
          <h2>Scrap Item Photos</h2>
          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin: 20px 0;">
            ${signedPhotoUrls.map(url => `
              <img src="${url}" alt="Scrap item" style="width: 100%; height: 200px; object-fit: cover; border-radius: 8px; border: 1px solid #ddd;" />
            `).join('')}
          </div>
        ` : ''}
        
        <h2 style="color: #2563eb;">Total Estimate: ₹${booking.total_estimate}</h2>
        
        ${booking.notes ? `<h2>Additional Notes</h2><p>${booking.notes}</p>` : ""}
      </div>
    `;

    try { await sendPushNotifications(supabase, booking); }
    catch { console.error('Push notification failed; continuing with email', { bookingId: booking.id }); }

    const config = workmailConfig(key => Deno.env.get(key));
    // Separate messages keep the internal action links out of customer mail.
    // Attempt both sends even if one is rejected by the provider.
    const jobs = [sendWorkmail(config, {
      to: config.address,
      replyTo: validEmail(rawBooking.email) ? rawBooking.email : config.address,
      subject: `KN TRADERS — new booking ${booking.id || ''}`,
      html: emailHtml,
    })];
    const customerEmail = rawBooking.email?.trim();
    if (validEmail(customerEmail)) jobs.push(sendWorkmail(config, {
      to: customerEmail,
      ...receivedEmail(rawBooking),
    }));
    const results = await Promise.allSettled(jobs);
    const notifications = {
      team: results[0].status === 'fulfilled' ? 'accepted_by_provider' : 'failed',
      customer: results.length === 1 ? 'skipped_no_valid_email' : results[1].status === 'fulfilled' ? 'accepted_by_provider' : 'failed',
    };
    const failed = results.some(result => result.status === 'rejected');
    if (failed) console.error('Booking email submission failed', { bookingId: booking.id, ...notifications });
    return new Response(JSON.stringify({ notifications }), {
      status: failed ? 502 : 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error sending email:", error);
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
