-- Fix 1: Revoke dangerous table-level SELECT permissions on bookings
-- These GRANT statements from migration 20260102064917 bypass RLS policies
REVOKE SELECT ON public.bookings FROM anon;
REVOKE SELECT ON public.bookings FROM authenticated;

-- Re-grant SELECT only for authenticated users (RLS policies will restrict access)
-- Admin SELECT policy already exists to control who can actually read
GRANT SELECT ON public.bookings TO authenticated;

-- Keep INSERT for booking submissions (both anon and authenticated can create bookings)
GRANT INSERT ON public.bookings TO anon;
GRANT INSERT ON public.bookings TO authenticated;

-- Fix 2: Create rate limiting table for upload protection
CREATE TABLE IF NOT EXISTS public.upload_rate_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_address TEXT NOT NULL,
  session_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create index for efficient lookups
CREATE INDEX IF NOT EXISTS idx_upload_rate_limits_ip_created 
ON public.upload_rate_limits (ip_address, created_at);

-- Enable RLS but no public policies (only service role access)
ALTER TABLE public.upload_rate_limits ENABLE ROW LEVEL SECURITY;

-- Auto-cleanup old rate limit records (older than 1 hour)
CREATE OR REPLACE FUNCTION public.cleanup_old_rate_limits()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.upload_rate_limits 
  WHERE created_at < now() - interval '1 hour';
END;
$$;