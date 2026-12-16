const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const EXTENSION_BY_MIME_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const ALLOWED_UPLOAD_ORIGINS = new Set([
  "https://kntraders.com",
  "https://www.kntraders.com",
  "https://sell-your-scrap.lovable.app",
  "https://id-preview--0df40f92-0f6d-4301-8db0-3d45e9ee28ff.lovable.app",
  "http://localhost:8080",
  "http://127.0.0.1:8080",
]);

type TurnstileResult = {
  success?: unknown;
  hostname?: unknown;
  action?: unknown;
};

export function isAllowedPhotoUploadOrigin(origin: string | null): origin is string {
  return Boolean(origin && ALLOWED_UPLOAD_ORIGINS.has(origin));
}

export function isValidPhotoUploadChallenge(result: TurnstileResult, origin: string | null): boolean {
  if (!isAllowedPhotoUploadOrigin(origin)) return false;
  return result.success === true &&
    result.hostname === new URL(origin).hostname &&
    result.action === "scrap_photo_upload";
}

export async function verifyPhotoUploadChallenge(
  token: string | null,
  secret: string | undefined,
  origin: string | null,
  fetcher: typeof fetch = fetch,
): Promise<boolean> {
  if (!token || token.length > 2048 || !secret || !isAllowedPhotoUploadOrigin(origin)) return false;

  try {
    const response = await fetcher("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      signal: AbortSignal.timeout(10000),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, response: token }),
    });
    const result = await response.json() as TurnstileResult;
    return response.ok && isValidPhotoUploadChallenge(result, origin);
  } catch {
    return false;
  }
}

export function photoUploadCorsHeaders(origin: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-session-id, x-turnstile-token",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  if (isAllowedPhotoUploadOrigin(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

export function normalizeSessionId(value: string | null): string {
  return value && UUID_PATTERN.test(value) ? value.toLowerCase() : crypto.randomUUID();
}

export function extensionForMimeType(mimeType: string): string | null {
  return EXTENSION_BY_MIME_TYPE[mimeType.toLowerCase()] ?? null;
}