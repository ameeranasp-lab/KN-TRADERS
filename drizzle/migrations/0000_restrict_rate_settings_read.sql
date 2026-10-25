DROP POLICY IF EXISTS "Anyone can view rate settings" ON public.rate_settings;
CREATE POLICY "Admins can view rate settings" ON public.rate_settings FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));
REVOKE SELECT ON public.rate_settings FROM anon;