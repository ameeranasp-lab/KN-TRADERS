declare const EdgeRuntime: { waitUntil(task: Promise<unknown>): void };
import { createServiceRequestHandler } from "./handler.ts";
Deno.serve(
  createServiceRequestHandler({
    env: (key) => Deno.env.get(key),
    fetch,
    waitUntil: (task) => EdgeRuntime.waitUntil(task),
    digest: async (value) =>
      Array.from(
        new Uint8Array(
          await crypto.subtle.digest(
            "SHA-256",
            new TextEncoder().encode(value),
          ),
        ),
        (byte) => byte.toString(16).padStart(2, "0"),
      ).join(""),
  }),
);

