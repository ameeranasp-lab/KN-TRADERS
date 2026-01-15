-- Create table to store scrap rate history
CREATE TABLE public.scrap_rate_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  item_name TEXT NOT NULL,
  rate NUMERIC NOT NULL,
  unit TEXT NOT NULL,
  recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.scrap_rate_history ENABLE ROW LEVEL SECURITY;

-- Allow public read access for rate history
CREATE POLICY "Anyone can view rate history" 
ON public.scrap_rate_history 
FOR SELECT 
USING (true);

-- Allow inserts from edge functions (service role)
CREATE POLICY "Service can insert rate history" 
ON public.scrap_rate_history 
FOR INSERT 
WITH CHECK (true);

-- Create index for efficient querying by item and date
CREATE INDEX idx_rate_history_item_date ON public.scrap_rate_history(item_name, recorded_at DESC);

-- Enable realtime for the table
ALTER PUBLICATION supabase_realtime ADD TABLE public.scrap_rate_history;