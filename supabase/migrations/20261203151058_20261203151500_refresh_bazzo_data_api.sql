/*
# Refresh BAZZO Data API visibility

1. Purpose
- Refreshes the managed Data API's view of the existing BAZZO tables and login function.
- Does not create, delete, or alter any customer, product, order, or administrator data.

2. Existing Objects
- `public.products` remains the public product catalog.
- `public.admin_login(text, text)` remains the server-only administrator login function.

3. Security
- Grants schema usage to the same public and authenticated roles already used by the storefront.
- Keeps product reads available to the storefront and keeps administrator login restricted to the server role.

4. Important Notes
- The comments are harmless metadata changes that trigger Supabase's schema refresh listener.
- No passwords, rows, columns, or policies are changed.
*/

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT ON public.products TO anon, authenticated;
COMMENT ON TABLE public.products IS 'BAZZO public product catalog';
COMMENT ON FUNCTION public.admin_login(text, text) IS 'BAZZO server-only administrator login';
NOTIFY pgrst, 'reload schema';