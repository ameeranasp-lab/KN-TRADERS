import { createReferenceTrackingOtpHandler } from "./handler.ts";
declare const EdgeRuntime: { waitUntil: (task: Promise<void>) => void };
Deno.serve(createReferenceTrackingOtpHandler({
  env: (key) => Deno.env.get(key),
  fetch,
  digest: async (value) =>
    Array.from(
      new Uint8Array(
        await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)),
      ),
      (byte) => byte.toString(16).padStart(2, "0"),
    ).join(""),
  waitUntil: (task) => EdgeRuntime.waitUntil(task),
}));
