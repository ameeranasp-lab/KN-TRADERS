-- Collapse the overlapping festival_settings policies into one read + one write rule
DROP POLICY IF EXISTS "Anyone can read festival settings" ON public.festival_settings;
DROP POLICY IF EXISTS "Anyone can view festival settings" ON public.festival_settings;
DROP POLICY IF EXISTS "Admins can update festival settings" ON public.festival_settings;
DROP POLICY IF EXISTS "Only admins can manage festival settings" ON public.festival_settings;

CREATE POLICY "Public can view festival settings"
  ON public.festival_settings
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can manage festival settings"
  ON public.festival_settings
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

GRANT SELECT ON public.festival_settings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.festival_settings TO authenticated;
GRANT ALL ON public.festival_settings TO service_role;