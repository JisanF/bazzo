/*
# Add additional Telegram recipient accounts

1. Purpose
- Let the store owner send order notifications to more than one Telegram account.

2. Modified Tables
- `public.settings`
- Adds `telegram_chat_ids` (text): a comma-separated list of extra Telegram chat IDs
  (for example "2144107007, 987654321"). The original `telegram_chat_id` column stays
  as the primary recipient and is never modified.

3. Security
- The column is intentionally NOT added to the anon/authenticated column-level SELECT
  grant, so the public storefront can never read Telegram recipient data.
- service_role keeps full access for the admin API and notification functions.

4. Important Notes
- Fully idempotent and safe to re-run.
- No existing values are changed or removed.
*/

ALTER TABLE public.settings
  ADD COLUMN IF NOT EXISTS telegram_chat_ids text NOT NULL DEFAULT '';

GRANT SELECT, UPDATE ON public.settings TO service_role;