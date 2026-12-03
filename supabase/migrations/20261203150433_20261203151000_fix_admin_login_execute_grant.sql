/*
# Restrict and restore the admin login RPC grant

1. Purpose
- Ensures the private admin login function can be called by the server-side admin service.
- Prevents browser clients from calling the password-checking function directly.

2. Modified Function
- `public.admin_login(text, text)` remains the existing password verification function.
- No table data, columns, or stored credentials are changed.

3. Security
- Removes EXECUTE permission from PUBLIC, anon, and authenticated.
- Grants EXECUTE only to service_role, which is used by the deployed admin service.

4. Important Notes
- The public storefront continues using its existing read policies.
- The admin service remains the only intended caller for administrator authentication.
*/

REVOKE EXECUTE ON FUNCTION public.admin_login(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_login(text, text) TO service_role;