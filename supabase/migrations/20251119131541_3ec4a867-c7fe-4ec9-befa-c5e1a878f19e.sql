-- Remove the trigger since we're handling emails from the frontend
DROP TRIGGER IF EXISTS trigger_notify_new_booking ON public.bookings;