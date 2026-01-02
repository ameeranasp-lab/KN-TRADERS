-- Grant permissions to the authenticator role which PostgREST uses
GRANT ALL ON public.bookings TO authenticator;

-- Make sure anon and authenticated can access sequences for auto-generated IDs
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Ensure proper inheritance
GRANT anon TO authenticator;
GRANT authenticated TO authenticator;