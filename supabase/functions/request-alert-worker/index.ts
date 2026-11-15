import { createAlertWorker } from "./handler.ts";
Deno.serve(
  createAlertWorker({
    env: (key) => Deno.env.get(key),
    fetch,
    digest: async () => {
      throw new Error("unused");
    },
  }),
);
