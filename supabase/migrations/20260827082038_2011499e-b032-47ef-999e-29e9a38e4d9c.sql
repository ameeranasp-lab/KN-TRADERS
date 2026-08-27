CREATE TABLE public.festival_settings (
  id boolean NOT NULL DEFAULT true PRIMARY KEY CHECK (id),
  mode text NOT NULL DEFAULT 'auto',
  forced_festival_id text,
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT ON public.festival_settings TO anon;
GRANT SELECT, UPDATE ON public.festival_settings TO authenticated;
GRANT ALL ON public.festival_settings TO service_role;

ALTER TABLE public.festival_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view festival settings" ON public.festival_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins can update festival settings" ON public.festival_settings FOR UPDATE TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER festival_settings_updated_at BEFORE UPDATE ON public.festival_settings
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.festival_settings (id, mode) VALUES (true, 'auto');

ALTER PUBLICATION supabase_realtime ADD TABLE public.festival_settings;