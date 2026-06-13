-- Explicit deny policies on order_tracking_otp
CREATE POLICY "No client SELECT on OTP" ON public.order_tracking_otp FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY "No client INSERT on OTP" ON public.order_tracking_otp FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY "No client UPDATE on OTP" ON public.order_tracking_otp FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY "No client DELETE on OTP" ON public.order_tracking_otp FOR DELETE TO anon, authenticated USING (false);

-- Explicit deny INSERT/UPDATE on upload_rate_limits
CREATE POLICY "No client INSERT on rate limits" ON public.upload_rate_limits FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY "No client UPDATE on rate limits" ON public.upload_rate_limits FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);