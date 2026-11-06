import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/supabase/vite";

import { seoPages } from "./build/seoPages";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const target = process.env.SEO_DEPLOYMENT_TARGET ?? 'production';
  if (!['production', 'preview'].includes(target)) throw new Error('SEO_DEPLOYMENT_TARGET must be production or preview');
  const noindex = target === 'preview';
  return {
  define: { 'import.meta.env.VITE_SEO_NOINDEX': JSON.stringify(String(noindex)) },
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    seoPages({ noindex }),
    mcpPlugin(),
    mode === 'development' &&
    componentTagger(),
  ].filter(Boolean),

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}; });

