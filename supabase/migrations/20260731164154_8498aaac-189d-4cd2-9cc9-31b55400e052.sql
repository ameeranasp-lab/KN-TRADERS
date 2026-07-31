ALTER TABLE public.live_scrap_rates REPLICA IDENTITY FULL;
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'live_scrap_rates'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.live_scrap_rates;
  END IF;
END $$;