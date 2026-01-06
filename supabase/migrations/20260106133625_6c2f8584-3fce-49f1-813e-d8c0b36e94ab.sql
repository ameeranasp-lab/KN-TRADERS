-- Fix 1: Revoke all public access to booking_action_tokens
-- This table should ONLY be accessed via service role in edge functions
REVOKE ALL ON public.booking_action_tokens FROM anon;
REVOKE ALL ON public.booking_action_tokens FROM authenticated;

-- Fix 2: Ensure user_roles table is properly protected
-- Users should only be able to read their own role (policy already exists)
-- But we need to ensure no broad grants exist
REVOKE SELECT ON public.user_roles FROM anon;
-- Keep SELECT for authenticated but RLS policy restricts to own role only
GRANT SELECT ON public.user_roles TO authenticated;

-- Fix 3: Revoke access to upload_rate_limits (server-only table)
REVOKE ALL ON public.upload_rate_limits FROM anon;
REVOKE ALL ON public.upload_rate_limits FROM authenticated;