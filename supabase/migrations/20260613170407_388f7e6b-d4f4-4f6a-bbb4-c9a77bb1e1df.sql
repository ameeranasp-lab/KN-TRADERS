
-- 1. Tighten order_tracking_otp: drop public UPDATE/INSERT (edge functions use service role)
DROP POLICY IF EXISTS "Allow OTP updates" ON public.order_tracking_otp;
DROP POLICY IF EXISTS "Allow OTP creation" ON public.order_tracking_otp;

-- 2. Tighten scrap_rate_history: drop public INSERT (edge function uses service role)
DROP POLICY IF EXISTS "Service can insert rate history" ON public.scrap_rate_history;

-- 3. Tighten upload_rate_limits: drop public INSERT (edge function uses service role)
DROP POLICY IF EXISTS "Service can insert rate limits" ON public.upload_rate_limits;

-- 4. Explicit deny on booking_action_tokens for clarity (edge function uses service role)
CREATE POLICY "No client access to action tokens"
  ON public.booking_action_tokens
  FOR SELECT
  TO anon, authenticated
  USING (false);

-- 5. Lock down is_admin SECURITY DEFINER function
REVOKE EXECUTE ON FUNCTION public.is_admin(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin(uuid) TO authenticated, service_role;

-- 6. Remove bookings from Realtime publication to prevent PII broadcast
ALTER PUBLICATION supabase_realtime DROP TABLE public.bookings;
