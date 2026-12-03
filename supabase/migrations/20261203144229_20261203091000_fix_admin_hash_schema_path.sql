/*
# Fix admin hashing extension lookup

1. Function Change
- Updates the existing `admin_login(text, text)` function to call `extensions.digest` explicitly.
- Keeps the corrected `admins.email` qualification and the same password and session behavior.

2. Security
- The function remains SECURITY DEFINER with a fixed search path.
- Public and anonymous execution remain revoked.
- Only the service role used by the admin edge function can execute it.

3. Data Safety
- No tables, columns, products, orders, or sessions are removed.
- Existing administrator data is preserved.
*/

CREATE OR REPLACE FUNCTION public.admin_login(p_email text, p_password text)
RETURNS TABLE (token uuid, email text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_admin public.admins%ROWTYPE;
  v_token uuid;
BEGIN
  SELECT admins.* INTO v_admin
  FROM public.admins
  WHERE admins.email = lower(p_email);

  IF NOT FOUND THEN
    RETURN;
  END IF;

  IF encode(extensions.digest(p_password || v_admin.salt, 'sha256'), 'hex') <> v_admin.password_hash THEN
    RETURN;
  END IF;

  INSERT INTO public.admin_sessions (admin_id)
  VALUES (v_admin.id)
  RETURNING admin_sessions.token INTO v_token;

  RETURN QUERY SELECT v_token, v_admin.email;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.admin_login(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_login(text, text) TO service_role;