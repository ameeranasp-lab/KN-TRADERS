-- Drop the existing restrictive INSERT policy
DROP POLICY IF EXISTS "Anyone can insert bookings" ON public.bookings;

-- Create a new PERMISSIVE policy for public inserts
CREATE POLICY "Allow public to insert bookings"
ON public.bookings
FOR INSERT
TO public
WITH CHECK (true);