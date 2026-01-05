-- Create table for secure booking action tokens
CREATE TABLE public.booking_action_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  action TEXT NOT NULL CHECK (action IN ('accepted', 'declined')),
  token TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT now() + interval '7 days',
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create index for fast token lookups
CREATE INDEX idx_booking_action_tokens_token ON public.booking_action_tokens(token) WHERE used_at IS NULL;

-- Enable RLS on the table
ALTER TABLE public.booking_action_tokens ENABLE ROW LEVEL SECURITY;

-- Only service role can access tokens (edge functions use service role)
-- No public access policies needed as tokens are validated server-side