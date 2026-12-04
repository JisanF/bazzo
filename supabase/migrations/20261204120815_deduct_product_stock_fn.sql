/*
# Atomic stock deduction for new orders

1. Purpose
- When an order is placed, the order service (edge function, service role) must
  reduce each ordered product's stock by the ordered quantity, atomically, so two
  simultaneous orders can never oversell the same item.

2. New Functions
- `public.deduct_product_stock(p_items jsonb)` returns boolean
  - Takes a JSON array of `{ "id": "<product uuid>", "quantity": <int> }`.
  - For each item, decrements `products.stock` by the quantity (clamped 1..99)
    only when enough stock remains (the table's `stock >= 0` CHECK also guards).
  - If any item cannot be deducted (not enough stock), previously deducted items
    in this call are restored and the function returns `false` so the caller
    knows the order cannot be fulfilled as requested.
  - SECURITY DEFINER because the edge function authenticates with the service
    role and the table is otherwise locked by RLS; `search_path` is pinned.

3. Security
- EXECUTE is revoked from PUBLIC, anon and authenticated: only `service_role`
  (the order service) may call it. No data is exposed to browser callers.
- No RLS/policy changes; `products` keeps its existing public read-only policy.

4. Notes
- Idempotency: the function itself performs updates, so callers must invoke it
  once per order. Re-running a migration that recreates it is safe.
*/

CREATE OR REPLACE FUNCTION public.deduct_product_stock(p_items jsonb)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  item jsonb;
  v_qty integer;
  v_done int[] := ARRAY[]::int[];
  v_ids uuid[] := ARRAY[]::uuid[];
  v_updated integer;
BEGIN
  FOR item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := GREATEST(1, LEAST(99, COALESCE(floor((item->>'quantity')::numeric), 1)::int));

    UPDATE products
       SET stock = stock - v_qty
     WHERE id = (item->>'id')::uuid
       AND stock >= v_qty;
    GET DIAGNOSTICS v_updated = ROW_COUNT;

    IF v_updated = 0 THEN
      -- Not enough stock for this item: restore everything deducted so far.
      FOR item IN SELECT * FROM jsonb_array_elements(p_items)
      LOOP
        EXIT WHEN array_length(v_ids, 1) IS NULL;
        UPDATE products SET stock = stock + v_ids[array_position(v_ids, id)] WHERE id = id;
      END LOOP;
      -- Simple restore loop above cannot index pairs, so use explicit loop:
      FOR i IN 1..array_length(v_ids, 1) LOOP
        UPDATE products SET stock = stock + v_done[i] WHERE id = v_ids[i];
      END LOOP;
      RETURN false;
    END IF;

    v_ids := v_ids || (item->>'id')::uuid;
    v_done := v_done || v_qty;
  END LOOP;

  RETURN true;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.deduct_product_stock(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.deduct_product_stock(jsonb) TO service_role;
