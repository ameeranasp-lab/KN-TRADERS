-- Create storage bucket for scrap item photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('scrap-photos', 'scrap-photos', true);

-- Create RLS policies for scrap-photos bucket
CREATE POLICY "Anyone can upload scrap photos"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'scrap-photos');

CREATE POLICY "Anyone can view scrap photos"
ON storage.objects
FOR SELECT
USING (bucket_id = 'scrap-photos');

CREATE POLICY "Admins can delete scrap photos"
ON storage.objects
FOR DELETE
USING (bucket_id = 'scrap-photos' AND auth.uid() IN (
  SELECT user_id FROM public.user_roles WHERE role = 'admin'
));

-- Add photo_urls column to bookings table
ALTER TABLE public.bookings
ADD COLUMN photo_urls jsonb DEFAULT '[]'::jsonb;