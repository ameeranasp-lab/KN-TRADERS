export function validEmail(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 254 && /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(value);
}

export function workmailConfig(get: (key: string) => string | undefined) {
  const address = get('BOOKING_WORK_EMAIL')?.trim() || '';
  const apiKey = get('RESEND_API_KEY') || '';
  if (!validEmail(address) || !address.toLowerCase().endsWith('@kntraders.com') || !apiKey) {
    throw new Error('Booking email is not configured: set BOOKING_WORK_EMAIL and RESEND_API_KEY and verify the sending domain.');
  }
  return { address, apiKey, from: `KN TRADERS <${address}>` };
}

export function escapeEmailHtml(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]!));
}

export function receivedEmail(booking: { id?: string; name?: string; preferred_date?: string; preferred_time?: string }) {
  const id = escapeEmailHtml(booking.id);
  const text = `Hello ${booking.name || 'there'},\n\nKN TRADERS has received your scrap enquiry. Reference: ${booking.id || 'Please contact our team'}.\nRequested date: ${booking.preferred_date || 'Not specified'}. Requested time: ${booking.preferred_time || 'Not specified'}.\n\nThis acknowledges your request; it does not confirm collection. Material acceptance, weighing, price and any transport charges must be agreed with our team. Reply to this email if you need to update your request.\n\nKN TRADERS\nhttps://kntraders.com\n+91 9497871067`;
  const html = `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#18344d"><img src="https://kntraders.com/kn-traders-logo.png" alt="KN TRADERS" width="180"><h1>We received your scrap enquiry</h1><p>Hello ${escapeEmailHtml(booking.name || 'there')},</p><p>Thank you for contacting KN TRADERS.</p><p><strong>Reference:</strong> ${id}</p><p><strong>Requested date:</strong> ${escapeEmailHtml(booking.preferred_date || 'Not specified')}<br><strong>Requested time:</strong> ${escapeEmailHtml(booking.preferred_time || 'Not specified')}</p><p>This acknowledges your request; it does not confirm collection. Material acceptance, weighing, price and any transport charges must be agreed with our team.</p><p>Reply to this email if you need to update your request.</p><p><a href="https://kntraders.com">KN TRADERS</a> · <a href="tel:+919497871067">+91 9497871067</a></p></div>`;
  return { subject: 'KN TRADERS — scrap enquiry received', html, text };
}

/** Provider acceptance is not proof of delivery; callers must handle rejection. */
export async function sendWorkmail(config: ReturnType<typeof workmailConfig>, message: { to: string; subject: string; html: string; text?: string; replyTo?: string }, fetcher: typeof fetch = fetch) {
  if (!validEmail(message.to) || (message.replyTo && !validEmail(message.replyTo))) throw new Error('Invalid email address');
  const response = await fetcher('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: config.from, to: [message.to], reply_to: message.replyTo || config.address, subject: message.subject, html: message.html, ...(message.text ? { text: message.text } : {}) }),
  });
  const result = await response.json();
  if (!response.ok || !result?.id) throw new Error(`Email provider rejected request (${response.status})`);
  return { id: result.id as string };
}
