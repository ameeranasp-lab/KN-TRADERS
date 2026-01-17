-- Fix 1: Make scrap-photos bucket private
UPDATE storage.buckets 
SET public = false 
WHERE id = 'scrap-photos';

-- Fix 2: Remove public SELECT policy on storage
DROP POLICY IF EXISTS "Anyone can view scrap photos" ON storage.objects;

-- Add admin-only viewing policy for scrap photos
CREATE POLICY "Admins can view scrap photos"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'scrap-photos' 
  AND public.is_admin(auth.uid())
);

-- Fix 3: Remove overly permissive OTP SELECT policy
DROP POLICY IF EXISTS "Allow OTP verification check" ON storage.objects;
DROP POLICY IF EXISTS "Allow OTP verification check" ON public.order_tracking_otp;

-- Restrict OTP table access - service role only (edge functions use service role)
-- No direct public access to OTP codes
-- The edge function handles OTP verification with service role key

-- Fix 4: Remove overly permissive bookings SELECT policy  
DROP POLICY IF EXISTS "Customers can view own bookings" ON public.bookings;

-- The bookings table should only be accessible by:
-- 1. Admins (already have policy)
-- 2. Via edge functions with service role for OTP-verified access
-- No direct public SELECT access to protect customer PII