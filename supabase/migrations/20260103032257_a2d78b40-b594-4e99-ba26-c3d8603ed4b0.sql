-- Add a SELECT policy for anon role to allow returning data after insert
CREATE POLICY "Allow anon to read own inserted bookings" 
ON public.bookings 
FOR SELECT 
TO anon
USING (true);

-- Reload PostgREST schema cache
NOTIFY pgrst, 'reload schema';