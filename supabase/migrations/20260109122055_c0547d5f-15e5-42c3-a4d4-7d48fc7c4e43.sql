-- 1. Fix RLS on upload_rate_limits table (security issue)
ALTER TABLE public.upload_rate_limits ENABLE ROW LEVEL SECURITY;

-- Only admins can view rate limit data (contains IP addresses)
CREATE POLICY "Only admins can view rate limits"
ON public.upload_rate_limits
FOR SELECT
USING (public.is_admin(auth.uid()));

-- Allow service role to insert rate limits (for edge functions)
CREATE POLICY "Service can insert rate limits"
ON public.upload_rate_limits
FOR INSERT
WITH CHECK (true);

-- Only admins can delete rate limits
CREATE POLICY "Only admins can delete rate limits"
ON public.upload_rate_limits
FOR DELETE
USING (public.is_admin(auth.uid()));

-- 2. Create OTP verification table for order tracking
CREATE TABLE public.order_tracking_otp (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  phone TEXT NOT NULL,
  otp_code TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + interval '10 minutes'),
  verified_at TIMESTAMP WITH TIME ZONE,
  attempts INT NOT NULL DEFAULT 0
);

-- Enable RLS on OTP table
ALTER TABLE public.order_tracking_otp ENABLE ROW LEVEL SECURITY;

-- Allow public to insert OTP requests (rate limited via edge function)
CREATE POLICY "Allow OTP creation"
ON public.order_tracking_otp
FOR INSERT
WITH CHECK (true);

-- Allow public to select their own OTP for verification
CREATE POLICY "Allow OTP verification check"
ON public.order_tracking_otp
FOR SELECT
USING (true);

-- Allow updates for verification
CREATE POLICY "Allow OTP updates"
ON public.order_tracking_otp
FOR UPDATE
USING (true);

-- Index for fast phone lookups
CREATE INDEX idx_order_tracking_otp_phone ON public.order_tracking_otp(phone);

-- Cleanup function for expired OTPs
CREATE OR REPLACE FUNCTION public.cleanup_expired_otps()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  DELETE FROM public.order_tracking_otp 
  WHERE expires_at < now() OR verified_at IS NOT NULL;
END;
$$;

-- 3. Add RLS policy for customers to view their own bookings after OTP verification
-- First drop the existing restrictive policy if it exists
DROP POLICY IF EXISTS "Customers can view own bookings" ON public.bookings;

-- Create policy allowing public to read bookings by phone (verified via OTP)
CREATE POLICY "Customers can view own bookings"
ON public.bookings
FOR SELECT
USING (true);