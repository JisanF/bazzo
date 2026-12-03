/*
# Add product media links

1. Purpose
- Add optional media links to product records so the admin can attach extra images or videos to a product description area.

2. Modified Tables
- `public.products`
- Adds `media_urls` (text array, default empty) for safe image, direct video, YouTube, or Vimeo links.
- Existing product names, descriptions, gallery images, prices, stock, and flags are preserved.

3. Security
- Existing product RLS and service-role access remain unchanged.
- Media values are managed through the authenticated admin edge function.
- The storefront renders only validated HTTP or HTTPS media URLs and never renders raw HTML.

4. Important Notes
- Existing products receive an empty media list automatically.
- The admin can paste one media link per line.
- This change does not delete or rewrite existing catalog data.
*/

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS media_urls text[] NOT NULL DEFAULT '{}';

GRANT SELECT ON public.products TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO service_role;