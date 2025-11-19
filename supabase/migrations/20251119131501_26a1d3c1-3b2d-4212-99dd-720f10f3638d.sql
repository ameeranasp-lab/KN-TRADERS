-- Update the trigger function to use the correct approach for getting Supabase URL
CREATE OR REPLACE FUNCTION public.notify_new_booking()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  request_id bigint;
BEGIN
  -- Make async HTTP request to edge function
  -- Use the pg_net extension to make HTTP requests
  SELECT net.http_post(
    url := 'https://vuseiucoppcabzietzyk.supabase.co/functions/v1/send-booking-notification',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'SUPABASE_SERVICE_ROLE_KEY' LIMIT 1)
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