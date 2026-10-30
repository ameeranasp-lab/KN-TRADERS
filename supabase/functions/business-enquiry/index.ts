import { createBusinessEnquiryHandler } from './handler.ts';
Deno.serve(createBusinessEnquiryHandler({
  env: name => Deno.env.get(name),
  fetch,
  digest: async value => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),n=>n.toString(16).padStart(2,'0')).join(''),
}));
