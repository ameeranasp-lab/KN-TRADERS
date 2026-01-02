-- Drop and recreate the insert policy with explicit permissions
DROP POLICY IF EXISTS "Public can create bookings" ON public.bookings;

-- Grant usage on schema
GRANT USAGE ON SCHEMA public TO anon;
GRANT USAGE ON SCHEMA public TO authenticated;

-- Grant insert permission on the table
GRANT INSERT ON public.bookings TO anon;
GRANT INSERT ON public.bookings TO authenticated;

-- Grant select for returning data after insert
GRANT SELECT ON public.bookings TO anon;
GRANT SELECT ON public.bookings TO authenticated;

-- Create permissive insert policy for anonymous and authenticated users
CREATE POLICY "Allow public booking creation" 
ON public.bookings 
FOR INSERT 
TO anon, authenticated
WITH CHECK (true);