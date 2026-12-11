export type Runtime = {
  env: (key: string) => string | undefined;
  fetch: typeof fetch;
  digest: (value: string) => Promise<string>;
  waitUntil?: (task: Promise<unknown>) => void;
};
export const idPattern =
  /^[a-f0-9]{8}-[a-f0-9]{4}-[1-5][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
export const secretPattern = /^[a-f0-9]{64}$/;
export const referencePattern = /^KN-[A-F0-9]{20}$/;
export function cors(origin: string) {
  return {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers":
      "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
    "Cache-Control": "no-store",
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
  };
}
export function reply(
  headers: Record<string, string>,
  body: unknown,
  status = 200,
) {
  return new Response(JSON.stringify(body), { status, headers });
}
export async function boundedJson(req: Request, max = 24000): Promise<unknown> {
  const reader = req.body?.getReader();
  if (!reader) throw new Error("invalid_body");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const part = await reader.read();
    if (part.done) break;
    size += part.value.length;
    if (size > max) {
      await reader.cancel();
      throw new Error("too_large");
    }
    chunks.push(part.value);
  }
  const data = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    data.set(chunk, offset);
    offset += chunk.length;
  }
  return JSON.parse(new TextDecoder().decode(data));
}
export function object(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object" && !Array.isArray(v);
}
export function text(v: unknown, min: number, max: number): v is string {
  return (
    typeof v === "string" &&
    v.trim().length >= min &&
    v.length <= max &&
    !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v)
  );
}
export const rpc = (deps: Runtime, name: string, body: unknown) =>
  deps.fetch(`${deps.env("SUPABASE_URL")}/rest/v1/rpc/${name}`, {
    method: "POST",
    signal: AbortSignal.timeout(15000),
    headers: {
      "Content-Type": "application/json",
      apikey: deps.env("SUPABASE_SERVICE_ROLE_KEY")!,
      Authorization: `Bearer ${deps.env("SUPABASE_SERVICE_ROLE_KEY")}`,
    },
    body: JSON.stringify(body),
  });

/** Server-owned origin allowlist; the database binds each origin to its workspace. */
export function requestOrigin(deps: Runtime, req: Request): string | null {
  const configured = (
    deps.env("SERVICE_REQUEST_ALLOWED_ORIGINS") ||
    deps.env("SERVICE_REQUEST_ALLOWED_ORIGIN") ||
    "https://kntraders.com"
  )
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  const origin = req.headers.get("origin");
  return origin && configured.includes(origin) ? origin : null;
}

