/*
# Add maintenance mode setting

1. Modified Tables
- `settings`: new column `maintenance_mode` (boolean, not null, default false).
  When true, the storefront shows a bilingual "site under maintenance" screen and
  stops taking orders. The admin panel keeps working normally.

2. Security
- RLS policy on `settings` is unchanged (public read of the single settings row).
- Explicit column-level SELECT grant for `maintenance_mode` to `anon` and
  `authenticated`, because the storefront reads settings with the anon key.
- Writes stay admin-only: only the `admin-api` edge function (service_role) can
  update this column.

3. Notes
- Idempotent: uses a conditional column add.
*/

ALTER TABLE settings ADD COLUMN IF NOT EXISTS maintenance_mode boolean NOT NULL DEFAULT false;

GRANT SELECT (maintenance_mode) ON settings TO anon, authenticated;
