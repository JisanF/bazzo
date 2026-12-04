/*
# Fix deduct_product_stock restore logic

1. Purpose
- Corrects the not-enough-stock path in `deduct_product_stock`: removes a broken
  duplicate restore loop so rollback of already-deducted items uses one clean,
  indexed loop over the deducted (id, quantity) pairs.

2. Modified Functions
- `public.deduct_product_stock(p_items jsonb)` — same behavior and signature;
  returns false and fully restores stock when any item lacks stock.

3. Security
- Unchanged: EXECUTE only for `service_role`; revoked from PUBLIC/anon/authenticated.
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
      FOR i IN 1..COALESCE(array_length(v_ids, 1), 0) LOOP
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
