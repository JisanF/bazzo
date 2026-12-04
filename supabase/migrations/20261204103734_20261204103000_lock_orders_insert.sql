/*
# Lock orders table: inserts only through the order function

1. Plain-English explanation
- Until now, anyone with the public website key could insert rows directly into
  the `orders` table using API tools — bypassing the website — creating fake
  orders (even marked "delivered") that would trigger Telegram notifications.
- This migration removes that public insert permission. Orders can now ONLY be
  created by the server-side create-order function, which validates prices and
  totals. Customers keep using the website exactly as before; nothing changes
  in the app.

2. Modified Tables
- `orders`: drops the "public_insert_orders" policy. No replacement policy is
  added on purpose: the server functions use the service role, which is not
  restricted by row level security, so legitimate ordering still works.

3. Security changes
- Direct inserts by anonymous visitors: BLOCKED (was: allowed for anyone).
- Reading, updating, deleting orders by anonymous visitors: already blocked
  (no policies existed for those) and remains blocked.
- Admin panel and order tracking are unaffected (service role).

4. Notes
- Idempotent: safe to re-run (IF EXISTS).
*/

DROP POLICY IF EXISTS "public_insert_orders" ON orders;
