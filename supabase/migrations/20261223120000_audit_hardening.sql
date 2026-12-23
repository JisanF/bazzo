/*
# Security hardening and stock fixes (audit, 23 Dec 2026)

1. Abuse protection
- `rate_limits` table + `rate_limit_hit(key, max, window_seconds)`: counts hits per key and
  returns true when the limit is passed. Used by the edge functions (login, orders,
  newsletter, tracking, support, visitors). Only service_role can use it.

2. Stock
- `restore_product_stock(items)`: gives stock back (used when an order is rejected or deleted,
  or when saving an order fails after stock was taken).

3. Locked-down permissions
- anon / authenticated lose every table privilege they do not need. Row level security was
  already blocking writes, this removes the extra permissions as a second lock.
- They keep: SELECT on products, banners, settings (public columns only), orders (own rows,
  row level security) and INSERT on email_subscribers (newsletter).

No data is changed or removed.
*/

CREATE TABLE IF NOT EXISTS public.rate_limits (
  key text PRIMARY KEY,
  hits integer NOT NULL DEFAULT 0,
  window_start timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.rate_limits FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.rate_limits TO service_role;

CREATE OR REPLACE FUNCTION public.rate_limit_hit(p_key text, p_max integer, p_window_seconds integer)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_hits integer;
BEGIN
  INSERT INTO public.rate_limits AS r (key, hits, window_start)
  VALUES (p_key, 1, now())
  ON CONFLICT (key) DO UPDATE SET
    hits = CASE WHEN r.window_start < now() - make_interval(secs => p_window_seconds) THEN 1 ELSE r.hits + 1 END,
    window_start = CASE WHEN r.window_start < now() - make_interval(secs => p_window_seconds) THEN now() ELSE r.window_start END
  RETURNING r.hits INTO v_hits;

  -- tidy up old rows now and then so the table never grows
  IF random() < 0.02 THEN
    DELETE FROM public.rate_limits WHERE window_start < now() - interval '1 day';
  END IF;

  RETURN v_hits > p_max;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.rate_limit_hit(text, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rate_limit_hit(text, integer, integer) TO service_role;

CREATE OR REPLACE FUNCTION public.restore_product_stock(p_items jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  item jsonb;
  v_qty integer;
BEGIN
  FOR item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := GREATEST(1, LEAST(99, COALESCE(floor((item->>'quantity')::numeric), 1)::int));
    UPDATE public.products SET stock = stock + v_qty WHERE id = (item->>'id')::uuid;
  END LOOP;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.restore_product_stock(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.restore_product_stock(jsonb) TO service_role;

-- Permissions: browsers (anon / authenticated) only get what the shop front really needs.
REVOKE ALL ON public.admins, public.admin_sessions, public.visitors FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.products, public.banners, public.orders FROM anon, authenticated;
REVOKE UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, SELECT ON public.email_subscribers FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.settings FROM anon, authenticated;
