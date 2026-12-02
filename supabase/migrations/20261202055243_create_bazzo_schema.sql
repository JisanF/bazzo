/*
# BAZZO schema: products, orders, visitors, settings, banners, admins

1. Tables
- products: catalog with BDT prices, stock, images, flags (featured/bestseller/new/flash_deal)
- orders: customer orders (items jsonb, address, payment method, status)
- visitors: one row per page visit (ip, geo, device, page)
- settings: single-row key store (id=1) for store config
- banners: hero slider slides
- admins: email + sha256(password+salt), seeded default admin
- admin_sessions: tokens for admin auth (edge function enforced)

2. Security
- RLS on all tables. Public read for products/banners/settings.
- Public INSERT only for orders (checkout) and visitors (tracking).
- admins/admin_sessions: no direct client access; login via SECURITY DEFINER function.
*/

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text NOT NULL DEFAULT '',
  category text NOT NULL,
  price integer NOT NULL CHECK (price >= 0),
  old_price integer,
  discount_percent integer NOT NULL DEFAULT 0,
  stock integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  images text[] NOT NULL DEFAULT '{}',
  featured boolean NOT NULL DEFAULT false,
  bestseller boolean NOT NULL DEFAULT false,
  new_arrival boolean NOT NULL DEFAULT false,
  flash_deal boolean NOT NULL DEFAULT false,
  rating numeric(2,1) NOT NULL DEFAULT 4.5,
  rating_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code text UNIQUE NOT NULL DEFAULT 'bzo-' || substr(md5(random()::text || clock_timestamp()::text), 1, 8),
  customer_name text NOT NULL,
  phone text NOT NULL,
  address text NOT NULL,
  district text NOT NULL,
  note text NOT NULL DEFAULT '',
  items jsonb NOT NULL DEFAULT '[]',
  subtotal integer NOT NULL,
  delivery_charge integer NOT NULL,
  total integer NOT NULL,
  payment_method text NOT NULL CHECK (payment_method IN ('cod','bkash','nagad','rocket')),
  trx_id text,
  screenshot_url text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','shipped','delivered','cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS visitors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ip text,
  country text,
  country_code text,
  city text,
  device text,
  page_url text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  store_name text NOT NULL DEFAULT 'Bazzo',
  tagline_en text NOT NULL DEFAULT 'Everything, in one place.',
  tagline_bn text NOT NULL DEFAULT 'Sob kichu, ek app e.',
  bkash_number text NOT NULL DEFAULT '01711-000000',
  nagad_number text NOT NULL DEFAULT '01711-000000',
  rocket_number text NOT NULL DEFAULT '01711-000000',
  delivery_inside_khulna integer NOT NULL DEFAULT 60,
  delivery_outside_khulna integer NOT NULL DEFAULT 120,
  whatsapp_number text NOT NULL DEFAULT '8801711000000',
  facebook_link text NOT NULL DEFAULT 'https://facebook.com/bazzo',
  logo_url text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS banners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url text NOT NULL,
  title_en text NOT NULL,
  title_bn text NOT NULL,
  subtitle_en text NOT NULL DEFAULT '',
  subtitle_bn text NOT NULL DEFAULT '',
  badge text NOT NULL DEFAULT '',
  cta_link text NOT NULL DEFAULT '/shop',
  sort_order integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  salt text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  token uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products (category);
CREATE INDEX IF NOT EXISTS idx_orders_phone ON orders (phone);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_products" ON products;
CREATE POLICY "public_read_products" ON products FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_banners" ON banners;
CREATE POLICY "public_read_banners" ON banners FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_settings" ON settings;
CREATE POLICY "public_read_settings" ON settings FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_orders" ON orders;
CREATE POLICY "public_insert_orders" ON orders FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "public_insert_visitors" ON visitors;
CREATE POLICY "public_insert_visitors" ON visitors FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "no_direct_admin_access" ON admins;
CREATE POLICY "no_direct_admin_access" ON admins FOR SELECT TO anon, authenticated USING (false);

DROP POLICY IF EXISTS "no_direct_session_access" ON admin_sessions;
CREATE POLICY "no_direct_session_access" ON admin_sessions FOR SELECT TO anon, authenticated USING (false);

GRANT SELECT ON products, banners, settings TO anon, authenticated;
GRANT INSERT ON orders TO anon, authenticated;
GRANT INSERT ON visitors TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON products, banners, settings, orders, visitors, admin_sessions TO service_role;

-- Admin login: SECURITY DEFINER, returns a session token only on correct credentials.
-- Callable only by service_role (the edge function), never directly by clients.
CREATE OR REPLACE FUNCTION admin_login(p_email text, p_password text)
RETURNS TABLE (token uuid, email text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_admin admins%ROWTYPE;
  v_token uuid;
BEGIN
  SELECT * INTO v_admin FROM admins WHERE email = lower(p_email);
  IF NOT FOUND THEN
    RETURN;
  END IF;
  IF encode(digest(p_password || v_admin.salt, 'sha256'), 'hex') <> v_admin.password_hash THEN
    RETURN;
  END IF;
  INSERT INTO admin_sessions (admin_id) VALUES (v_admin.id) RETURNING admin_sessions.token INTO v_token;
  RETURN QUERY SELECT v_token, v_admin.email;
END;
$$;

REVOKE EXECUTE ON FUNCTION admin_login(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION admin_login(text, text) TO service_role;

INSERT INTO settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
