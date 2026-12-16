-- Link orders to signed-in customers so they can see their own order history.
-- NOTE: this file is a copy for reference only. The live schema change is applied
-- through the Supabase MCP apply_migration tool with this exact SQL.
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS orders_user_id_idx ON public.orders (user_id);

DROP POLICY IF EXISTS "authenticated_read_own_orders" ON public.orders;
CREATE POLICY "authenticated_read_own_orders" ON public.orders
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

GRANT SELECT ON public.orders TO authenticated;
