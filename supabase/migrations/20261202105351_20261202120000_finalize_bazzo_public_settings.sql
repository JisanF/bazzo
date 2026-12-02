/*
# Finalize Bazzo public brand settings

1. Purpose
- Keep the live settings row aligned with the final logo, pure Bangla tagline, and owner-provided Facebook page.
- This makes the database-backed storefront match the app defaults on fresh and existing deployments.

2. Modified settings
- `settings.logo_url`: points to the single final public logo path.
- `settings.tagline_bn`: uses pure Bangla text.
- `settings.facebook_link`: points to the owner-provided Facebook username.

3. Security
- No new tables, columns, policies, grants, or permissions are added.
- Existing settings access controls remain unchanged.

4. Data safety
- Only the single settings row values above are updated.
- No customer, order, product, visitor, or admin records are removed.
*/

UPDATE public.settings
SET
  logo_url = '/BAZZO.png',
  tagline_bn = 'সবকিছু, এক জায়গায়।',
  facebook_link = 'https://www.facebook.com/bazzobd'
WHERE id = 1;
