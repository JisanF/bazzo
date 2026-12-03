/*
# Fix admin login field resolution

1. Function Change
- Replaces the existing `admin_login(text, text)` function without changing its public return shape.
- Qualifies the `admins.email` column so it cannot be confused with the function's returned `email` field.
- Keeps SHA-256 password verification, session creation, and the SECURITY DEFINER search path unchanged.

2. Security
- Anonymous and public execution remain revoked.
- The Supabase service role used by the admin edge function retains execution permission.
- Passwords are never returned; a successful login returns only a session token and email.

3. Data Safety
- No tables, columns, products, orders, or existing sessions are deleted.
- Existing administrator records remain unchanged.
*/

CREATE OR REPLACE FUNCTION public.admin_login(p_email text, p_password text)
RETURNS TABLE (token uuid, email text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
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

  IF encode(digest(p_password || v_admin.salt, 'sha256'), 'hex') <> v_admin.password_hash THEN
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