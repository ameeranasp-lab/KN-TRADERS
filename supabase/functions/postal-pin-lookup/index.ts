import { createPinLookupHandler } from "./handler.ts";
Deno.serve(
  createPinLookupHandler({
    env: (key) => Deno.env.get(key),
    fetch,
    digest: async () => {
      throw new Error("unused");
    },
  }),
);
