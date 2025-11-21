-- Drop ALL existing INSERT policies on bookings
DROP POLICY IF EXISTS "Allow public to insert bookings" ON public.bookings;
DROP POLICY IF EXISTS "Anyone can insert bookings" ON public.bookings;

-- Create a PERMISSIVE policy (this is the default and correct type)
CREATE POLICY "Public can create bookings"
ON public.bookings
AS PERMISSIVE
FOR INSERT
TO anon, authenticated
WITH CHECK (true);