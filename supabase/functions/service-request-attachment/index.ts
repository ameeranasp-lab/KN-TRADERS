import { createAttachmentHandler } from "./handler.ts";
Deno.serve(
  createAttachmentHandler({
    env: (key) => Deno.env.get(key),
    fetch,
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
