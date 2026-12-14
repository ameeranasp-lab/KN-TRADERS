import { describe, expect, it } from 'vitest';
import { extensionForMimeType, normalizeSessionId } from '../../supabase/functions/upload-scrap-photo/security';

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