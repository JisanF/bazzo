/*
# Update BAZZO brand asset and contact/payment settings

1. Modified Table
- `settings.logo_url`: points to the uploaded BAZZO logo asset used by the storefront.
- `settings.bkash_number`: the owner’s bKash number used at checkout.
- `settings.nagad_number`: the owner’s Nagad number used at checkout.
- `settings.rocket_number`: the same owner number for Rocket manual payment.
- `settings.whatsapp_number`: the owner’s WhatsApp contact used by the footer button.

2. Security
- No tables or permissions are changed.
- Telegram credentials are intentionally not stored in the database or browser code. Notification functions continue to read them only from protected Edge Function secrets.

3. Notes
- This migration is idempotent and updates the single settings row only.
- The uploaded logo is a public static asset, so it can be used by the header, footer, and favicon.
*/

INSERT INTO settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

UPDATE settings
SET
  logo_url = '/BAZZO.png',
  bkash_number = '+8801344224546',
  nagad_number = '+8801344224546',
  rocket_number = '+8801344224546',
  whatsapp_number = '8801344224546'
WHERE id = 1;
