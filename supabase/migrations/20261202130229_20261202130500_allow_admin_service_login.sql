/*
# Allow the admin edge function to perform secure login

1. Database Change
- Updates the existing `admin_login(text, text)` function permissions only.
- No tables, rows, columns, or stored customer data are changed.

2. Security
- Removes default public and anonymous execution access from the SECURITY DEFINER login function.
- Grants execution to `service_role`, which is the only role used by the admin edge function.
- The browser still cannot call this function directly.

3. Important Notes
- The admin account itself is seeded separately as data so this permission change remains safe to replay.
- Existing password hashing and session creation behavior are unchanged.
*/

REVOKE EXECUTE ON FUNCTION public.admin_login(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_login(text, text) TO service_role;