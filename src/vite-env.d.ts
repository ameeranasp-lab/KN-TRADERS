/// <reference types="vite/client" />

// Node-style env is available at runtime inside the generated MCP edge function.
declare const process: { env: Record<string, string | undefined> };
