UPDATE public.site_settings
SET features = jsonb_set(features, '{priceChat}', 'true'::jsonb, true),
    updated_at = now()
WHERE id = 1;