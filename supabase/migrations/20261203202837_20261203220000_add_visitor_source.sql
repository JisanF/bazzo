/*
# Add visitor source tracking

1. Purpose
- Add a small `source` field so the admin can see how visitors arrived, such as Direct, Google, Facebook, or another referring domain.

2. Modified Tables
- `public.visitors`
- Adds `source` (text, nullable) for the visitor acquisition source.
- Existing visitor columns are preserved so no historical data is removed.

3. Security
- The existing visitor table RLS and service-role access remain unchanged.
- The public storefront still cannot read visitor records directly.
- The tracking edge function writes visitor records using the service role.

4. Important Notes
- New visits stop storing IP addresses and page URLs in the application flow.
- Existing historical IP and page URL values are not deleted.
- Country is taken from the hosting platform country header first, with a limited fallback lookup.
*/

ALTER TABLE public.visitors
  ADD COLUMN IF NOT EXISTS source text;

GRANT INSERT ON public.visitors TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.visitors TO service_role;