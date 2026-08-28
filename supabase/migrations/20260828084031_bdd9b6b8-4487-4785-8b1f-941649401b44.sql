-- Role checker used by RLS policies (avoids recursive RLS checks)
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  );
$$;

-- Single-row settings table: proper primary key
ALTER TABLE public.festival_settings
  DROP COLUMN IF EXISTS id,
  ADD COLUMN id smallint PRIMARY KEY DEFAULT 1;

-- Public can read the active festival mode; only admins can change it
GRANT SELECT ON public.festival_settings TO anon;
GRANT SELECT ON public.festival_settings TO authenticated;
GRANT ALL ON public.festival_settings TO service_role;

ALTER TABLE public.festival_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read festival settings" ON public.festival_settings;
CREATE POLICY "Anyone can read festival settings"
ON public.festival_settings
FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Only admins can manage festival settings" ON public.festival_settings;
CREATE POLICY "Only admins can manage festival settings"
ON public.festival_settings
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Keep the admin UI in sync when settings change
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.festival_settings;
EXCEPTION
  WHEN duplicate_object THEN
    NULL;
END
$$;