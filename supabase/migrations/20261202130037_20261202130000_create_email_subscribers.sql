/*
# Create email subscribers table

1. New Tables
- `email_subscribers` stores one email address per subscriber and the time the subscription was created.
- `email` is the primary key so the same address cannot be subscribed repeatedly.
- `subscribed_at` records when the address was submitted.

2. Application Changes
- The public footer can add an email address without exposing subscriber records to visitors.
- Repeated subscriptions are safely handled by the unique primary key.

3. Security
- Row Level Security is enabled on `email_subscribers`.
- Anonymous and authenticated visitors may insert an email address only.
- Only `service_role` receives read, update, and delete policies and grants for store administration.
- Separate policies are used for each CRUD operation.

4. Important Notes
- This is a single-store subscription list and does not require user accounts.
- No existing tables or columns are changed or removed.
*/

CREATE TABLE IF NOT EXISTS public.email_subscribers (
  email text PRIMARY KEY,
  subscribed_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.email_subscribers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_insert_email_subscribers" ON public.email_subscribers;
CREATE POLICY "public_insert_email_subscribers"
ON public.email_subscribers FOR INSERT
TO anon, authenticated
WITH CHECK (length(trim(email)) BETWEEN 3 AND 320);

DROP POLICY IF EXISTS "service_select_email_subscribers" ON public.email_subscribers;
CREATE POLICY "service_select_email_subscribers"
ON public.email_subscribers FOR SELECT
TO service_role
USING (true);

DROP POLICY IF EXISTS "service_update_email_subscribers" ON public.email_subscribers;
CREATE POLICY "service_update_email_subscribers"
ON public.email_subscribers FOR UPDATE
TO service_role
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "service_delete_email_subscribers" ON public.email_subscribers;
CREATE POLICY "service_delete_email_subscribers"
ON public.email_subscribers FOR DELETE
TO service_role
USING (true);

GRANT INSERT ON public.email_subscribers TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.email_subscribers TO service_role;