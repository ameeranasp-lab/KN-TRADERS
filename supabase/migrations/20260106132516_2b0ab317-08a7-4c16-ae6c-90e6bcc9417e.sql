-- Fix 1: Drop the dangerous policy that exposes all customer data
DROP POLICY IF EXISTS "Allow anon to read own inserted bookings" ON public.bookings;

-- Fix 2: Update the is_admin function to only check the caller's own status (prevents enumeration)
CREATE OR REPLACE FUNCTION public.is_admin(user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_roles.user_id = is_admin.user_id
      AND role = 'admin'
      AND is_admin.user_id = auth.uid()  -- Only allow checking own status
  )
$$;

-- Fix 3: Drop the unrestricted storage upload policy
DROP POLICY IF EXISTS "Anyone can upload scrap photos" ON storage.objects;