import { describe, expect, it, vi } from 'vitest';
import { workmailConfig, sendWorkmail, receivedEmail, validEmail } from '../../supabase/functions/_shared/workmail';

const config = workmailConfig(key => ({ BOOKING_WORK_EMAIL: 'office@kntraders.com', RESEND_API_KEY: 'test-key' })[key]);
describe('booking workmail', () => {
  it('requires an explicit company mailbox and API key instead of using a test sender', () => {
    expect(() => workmailConfig(() => undefined)).toThrow('not configured');
    expect(() => workmailConfig(key => key === 'BOOKING_WORK_EMAIL' ? 'onboarding@resend.dev' : 'key')).toThrow();
    expect(validEmail('x@kntraders.com\r\nBcc: someone@example.com')).toBe(false);
  });
  it('uses the work address as sender and reply destination for the customer', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: 'message-1' }), { status: 200 }));
    await sendWorkmail(config, { to: 'customer@example.com', ...receivedEmail({ id: 'booking-1', name: 'Customer' }) }, fetcher);
    expect(JSON.parse(fetcher.mock.calls[0][1].body)).toMatchObject({
      from: 'KN TRADERS <office@kntraders.com>', to: ['customer@example.com'], reply_to: 'office@kntraders.com',
    });
  });
  it('routes staff replies to the customer without exposing the team email as a CC', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: 'message-2' }), { status: 200 }));
    await sendWorkmail(config, { to: config.address, replyTo: 'customer@example.com', subject: 'New booking', html: 'Internal details' }, fetcher);
    const body = JSON.parse(fetcher.mock.calls[0][1].body);
    expect(body.to).toEqual(['office@kntraders.com']);
    expect(body.reply_to).toBe('customer@example.com');
    expect(body.cc).toBeUndefined();
  });
  it('does not report provider errors as successful email submissions', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: 'Domain not verified' }), { status: 403 }));
    await expect(sendWorkmail(config, { to: 'customer@example.com', subject: 'Test', html: 'Test' }, fetcher)).rejects.toThrow('rejected');
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it('escapes user text and clearly distinguishes receipt from confirmed collection', () => {
    const mail = receivedEmail({ id: 'booking-1', name: '<img src=x onerror=alert(1)>', preferred_date: '<script>test</script>' });
    expect(mail.html).not.toContain('<script>');
    expect(mail.html).not.toContain('<img src=x');
    expect(mail.html).toContain('does not confirm collection');
    expect(mail.text).toContain('booking-1');
    expect(mail.html).not.toContain('update-booking-status');
  });
});
