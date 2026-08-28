-- has_role is intentionally executable by authenticated users because every admin-only
-- RLS policy evaluates it on their behalf. Anon never needs to call it directly.
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;

-- Disable festival theming right now; admins can change this later from /admin
INSERT INTO public.festival_settings (id, mode, forced_festival_id, updated_at)
VALUES (1, 'off', null, now())
ON CONFLICT (id) DO UPDATE SET mode = 'off', forced_festival_id = null, updated_at = now();