-- First, update the notify_new_booking function to include photo_urls
CREATE OR REPLACE FUNCTION public.notify_new_booking()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  request_id bigint;
  supabase_url text;
  service_role_key text;
BEGIN
  -- Get Supabase URL and service role key from vault
  supabase_url := (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'SUPABASE_URL' LIMIT 1);
  service_role_key := (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'SUPABASE_SERVICE_ROLE_KEY' LIMIT 1);
  
  -- Make async HTTP request to edge function
  SELECT net.http_post(
    url := supabase_url || '/functions/v1/send-booking-notification',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || service_role_key
    ),
    body := jsonb_build_object(
      'name', NEW.name,
      'email', NEW.email,
      'phone', NEW.phone,
      'address', NEW.address,
      'pincode', NEW.pincode,
      'city', NEW.city,
      'state', NEW.state,
      'preferred_date', NEW.preferred_date,
      'preferred_time', NEW.preferred_time,
      'scrap_items', NEW.scrap_items,
      'total_estimate', NEW.total_estimate,
      'notes', NEW.notes,
      'photo_urls', NEW.photo_urls
    )
  ) INTO request_id;
  
  -- Log the request
  RAISE NOTICE 'Email notification request sent with ID: %', request_id;
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log error but don't fail the booking insert
    RAISE WARNING 'Failed to send email notification: %', SQLERRM;
    RETURN NEW;
END;
$$;

-- Drop the trigger if it exists
DROP TRIGGER IF EXISTS trigger_notify_new_booking ON public.bookings;

-- Create trigger to automatically send email notifications when a new booking is created
CREATE TRIGGER trigger_notify_new_booking
  AFTER INSERT ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_new_booking();