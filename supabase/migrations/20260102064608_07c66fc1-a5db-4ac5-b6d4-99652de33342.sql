-- Drop the existing restrictive policy
DROP POLICY IF EXISTS "Public can create bookings" ON public.bookings;

-- Create a new PERMISSIVE policy for public booking creation
CREATE POLICY "Public can create bookings" 
ON public.bookings 
FOR INSERT 
TO anon, authenticated
WITH CHECK (true);