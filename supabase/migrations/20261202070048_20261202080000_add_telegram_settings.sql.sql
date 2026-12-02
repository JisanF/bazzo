/*
# Add Telegram notification settings

1. Modified Tables
- `settings`: adds two new optional columns:
  - `telegram_chat_id` (text): the Telegram chat / user ID that receives notifications (e.g. 2144107007).
  - `telegram_bot_token` (text): the bot token from @BotFather used to send the messages.
2. Data
- Pre-fills telegram_chat_id with 2144107007 on the existing settings row (id = 1).
3. Security
- RLS unchanged. Table-level SELECT is revoked from anon/authenticated and replaced with a
  column-level grant that EXCLUDES telegram_bot_token and telegram_chat_id, so the public
  storefront can never read the bot token. service_role keeps full access for the admin API
  and edge functions.
4. Notes
- Fully idempotent: safe to re-run.
- Edge functions read the credentials server-side; they are never sent to the browser.
*/

ALTER TABLE settings ADD COLUMN IF NOT EXISTS telegram_chat_id text;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS telegram_bot_token text;

UPDATE settings
SET telegram_chat_id = '2144107007'
WHERE id = 1 AND (telegram_chat_id IS NULL OR telegram_chat_id = '');

REVOKE SELECT ON settings FROM anon, authenticated;

GRANT SELECT (id, store_name, tagline_en, tagline_bn, bkash_number, nagad_number, rocket_number,
  delivery_inside_khulna, delivery_outside_khulna, whatsapp_number, facebook_link, logo_url)
  ON settings TO anon, authenticated;

GRANT SELECT, UPDATE ON settings TO service_role;
