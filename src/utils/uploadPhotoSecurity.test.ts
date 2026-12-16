import { describe, expect, it } from 'vitest';
import {
  extensionForMimeType,
  isAllowedPhotoUploadOrigin,
  isValidPhotoUploadChallenge,
  normalizeSessionId,
  photoUploadCorsHeaders,
  verifyPhotoUploadChallenge,
} from '../../supabase/functions/upload-scrap-photo/security';

describe('photo upload path safeguards', () => {
  it('keeps only valid UUID session folders and replaces traversal input', () => {
    const valid = '11111111-1111-4111-8111-111111111111';
    expect(normalizeSessionId(valid)).toBe(valid);
    const unsafe = normalizeSessionId('../../outside\\folder');
    expect(unsafe).toMatch(/^[0-9a-f-]{36}$/i);
    expect(unsafe).not.toMatch(/[./\\]/);
  });

  it('chooses storage extensions from supported MIME types, never filenames', () => {
    expect(extensionForMimeType('image/jpeg')).toBe('jpg');
    expect(extensionForMimeType('image/png')).toBe('png');
    expect(extensionForMimeType('image/webp')).toBe('webp');
    expect(extensionForMimeType('application/x-sh')).toBeNull();
  });
});

describe('photo upload verification', () => {
  const origin = 'https://kntraders.com';

  it('accepts only configured company and preview origins', () => {
    expect(isAllowedPhotoUploadOrigin(origin)).toBe(true);
    expect(isAllowedPhotoUploadOrigin('https://attacker.example')).toBe(false);
    expect(photoUploadCorsHeaders(origin)['Access-Control-Allow-Origin']).toBe(origin);
    expect(photoUploadCorsHeaders('https://attacker.example')).not.toHaveProperty('Access-Control-Allow-Origin');
  });

  it('requires a successful challenge for the request hostname and upload action', () => {
    expect(isValidPhotoUploadChallenge({ success: true, hostname: 'kntraders.com', action: 'scrap_photo_upload' }, origin)).toBe(true);
    expect(isValidPhotoUploadChallenge({ success: true, hostname: 'attacker.example', action: 'scrap_photo_upload' }, origin)).toBe(false);
    expect(isValidPhotoUploadChallenge({ success: true, hostname: 'kntraders.com', action: 'contact' }, origin)).toBe(false);
    expect(isValidPhotoUploadChallenge({ success: false, hostname: 'kntraders.com', action: 'scrap_photo_upload' }, origin)).toBe(false);
  });

  it('sends the challenge to the verifier and rejects missing or invalid tokens', async () => {
    let requestBody: unknown;
    const fetcher: typeof fetch = async (_input, init) => {
      requestBody = JSON.parse(String(init?.body));
      return new Response(JSON.stringify({ success: true, hostname: 'kntraders.com', action: 'scrap_photo_upload' }), { status: 200 });
    };
    expect(await verifyPhotoUploadChallenge('one-time-token', 'server-secret', origin, fetcher)).toBe(true);
    expect(requestBody).toEqual({ secret: 'server-secret', response: 'one-time-token' });
    expect(await verifyPhotoUploadChallenge(null, 'server-secret', origin, fetcher)).toBe(false);
    expect(await verifyPhotoUploadChallenge('token', undefined, origin, fetcher)).toBe(false);
    expect(await verifyPhotoUploadChallenge('token', 'server-secret', 'https://attacker.example', fetcher)).toBe(false);
  });
});