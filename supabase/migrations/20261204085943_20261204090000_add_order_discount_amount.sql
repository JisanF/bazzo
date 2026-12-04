/*
# Add discount_amount to orders

1. Modified Tables
- `orders`: adds `discount_amount` (integer, default 0) — the automatic monthly
  offer discount for the order, in taka. Existing orders keep working; NULL and
  old rows read as 0.

2. Security
- No RLS changes: the column is written by the create-order edge function using
  the service role, which already bypasses RLS. Public read access is unchanged.
- No new grants needed: the table's existing grants cover new columns for the
  roles that already have table-level privileges.

3. Notes
- Idempotent: uses IF NOT EXISTS.
- The client-sent discount is clamped server-side (max 30% of subtotal) in the
  create-order function, so totals can never be manipulated.
*/

ALTER TABLE orders ADD COLUMN IF NOT EXISTS discount_amount integer NOT NULL DEFAULT 0;
