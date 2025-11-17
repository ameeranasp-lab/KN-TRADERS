-- Move pg_net extension to extensions schema (security best practice)
-- This resolves the "0014_extension_in_public" security warning
DROP EXTENSION IF EXISTS pg_net CASCADE;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;