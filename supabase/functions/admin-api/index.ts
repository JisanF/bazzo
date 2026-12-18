import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  try {
    const url = new URL(req.url);
    const route = url.pathname.replace(/\/admin-api\/?$/, "").replace(/\/$/, "");
    const action = url.searchParams.get("action") || route;

    // ---------------- login ----------------
    if (req.method === "POST" && action === "login") {
      const { email, password } = await req.json();
      if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
        return json({ error: "Email and password required" }, 400);
      }
      const { data, error } = await supabase.rpc("admin_login", {
        p_email: email.trim().toLowerCase(),
        p_password: password,
      });
      if (error) return json({ error: "Admin authentication service is unavailable" }, 503);
      const row = data && data[0];
      if (!row || !row.token) return json({ error: "Invalid email or password" }, 401);
      return json({ token: row.token, email: row.email });
    }

    // ---------------- token auth for everything below ----------------
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (!token) return json({ error: "Unauthorized" }, 401);

    const { data: session, error: sessErr } = await supabase
      .from("admin_sessions")
      .select("token, created_at, admins(email)")
      .eq("token", token)
      .maybeSingle();
    if (sessErr || !session) return json({ error: "Unauthorized" }, 401);

    // Sessions expire after 30 days; the client re-logs in with a fresh token.
    const sessionAge = Date.now() - new Date((session as { created_at: string }).created_at).getTime();
    if (sessionAge > 30 * 24 * 60 * 60 * 1000) {
      await supabase.from("admin_sessions").delete().eq("token", token);
      return json({ error: "Session expired, please log in again" }, 401);
    }

    // ---------------- change password ----------------
    if (req.method === "POST" && action === "change-password") {
      const { current_password, new_password } = await req.json();
      if (typeof new_password !== "string" || new_password.length < 6) {
        return json({ error: "New password must be at least 6 characters" }, 400);
      }
      const adminId = (session as unknown as { admins: { email: string } }).admins?.email;
      const email = typeof adminId === "string" ? adminId : null;
      if (!email) return json({ error: "Unauthorized" }, 401);

      // verify current password by attempting login, then update
      const { data: check } = await supabase.rpc("admin_login", {
        p_email: email, p_password: current_password,
      });
      if (!check || !check[0]) return json({ error: "Current password is incorrect" }, 401);

      // consume the verification token it just created
      await supabase.from("admin_sessions").delete().eq("token", check[0].token);

      const newSalt = crypto.randomUUID().replace(/-/g, "");
      const dataDigest = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(new_password + newSalt)
      );
      const newHash = Array.from(new Uint8Array(dataDigest))
        .map((b) => b.toString(16).padStart(2, "0")).join("");

      const { data: adminRow } = await supabase
        .from("admins")
        .select("id")
        .eq("email", email)
        .maybeSingle();
      if (!adminRow) return json({ error: "Admin not found" }, 404);

      const { error: updErr } = await supabase
        .from("admins")
        .update({ password_hash: newHash, salt: newSalt })
        .eq("id", adminRow.id);
      if (updErr) return json({ error: updErr.message }, 500);

      // invalidate all sessions, issue a fresh one
      await supabase.from("admin_sessions").delete().eq("admin_id", adminRow.id);
      const { data: newSess, error: newSessErr } = await supabase
        .from("admin_sessions")
        .insert({ admin_id: adminRow.id })
        .select("token")
        .single();
      if (newSessErr) return json({ error: newSessErr.message }, 500);
      return json({ ok: true, token: newSess.token });
    }

    // ---------------- products CRUD ----------------
    if (action === "products") {
      if (req.method === "GET") {
        const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
        if (error) return json({ error: error.message }, 500);
        return json({ products: data });
      }
      if (req.method === "POST") {
        const body = await req.json();
        const { data, error } = await supabase.from("products").insert(body).select().single();
        if (error) return json({ error: error.message }, 400);
        return json({ product: data });
      }
      if (req.method === "PUT") {
        const body = await req.json();
        const { id, ...fields } = body;
        if (!id) return json({ error: "Product id required" }, 400);
        const { data, error } = await supabase.from("products").update(fields).eq("id", id).select().single();
        if (error) return json({ error: error.message }, 400);
        return json({ product: data });
      }
      if (req.method === "DELETE") {
        const id = url.searchParams.get("id");
        if (!id) return json({ error: "Product id required" }, 400);
        const { error } = await supabase.from("products").delete().eq("id", id);
        if (error) return json({ error: error.message }, 400);
        return json({ ok: true });
      }
    }

    // ---------------- banners CRUD ----------------
    if (action === "banners") {
      if (req.method === "GET") {
        const { data, error } = await supabase.from("banners").select("*").order("sort_order");
        if (error) return json({ error: error.message }, 500);
        return json({ banners: data });
      }
      if (req.method === "POST") {
        const body = await req.json();
        const { data, error } = await supabase.from("banners").insert(body).select().single();
        if (error) return json({ error: error.message }, 400);
        return json({ banner: data });
      }
      if (req.method === "PUT") {
        const body = await req.json();
        const { id, ...fields } = body;
        if (!id) return json({ error: "Banner id required" }, 400);
        const { data, error } = await supabase.from("banners").update(fields).eq("id", id).select().single();
        if (error) return json({ error: error.message }, 400);
        return json({ banner: data });
      }
      if (req.method === "DELETE") {
        const id = url.searchParams.get("id");
        if (!id) return json({ error: "Banner id required" }, 400);
        const { error } = await supabase.from("banners").delete().eq("id", id);
        if (error) return json({ error: error.message }, 400);
        return json({ ok: true });
      }
    }

    // ---------------- orders ----------------
    if (action === "orders") {
      if (req.method === "GET") {
        const search = url.searchParams.get("search") || "";
        let q = supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(200);
        if (search) q = q.or(`phone.ilike.%${search}%,customer_name.ilike.%${search}%,order_code.ilike.%${search}%`);
        const { data, error } = await q;
        if (error) return json({ error: error.message }, 500);
        return json({ orders: data });
      }
      if (req.method === "PUT") {
        const body = await req.json();
        const { id, status } = body;
        if (!id || !["pending", "confirmed", "shipped", "delivered", "cancelled"].includes(status)) {
          return json({ error: "Invalid order update" }, 400);
        }
        const { data, error } = await supabase.from("orders").update({ status }).eq("id", id).select().single();
        if (error) return json({ error: error.message }, 400);
        return json({ order: data });
      }
      if (req.method === "DELETE") {
        const id = url.searchParams.get("id");
        if (!id) return json({ error: "Order id required" }, 400);
        const { error } = await supabase.from("orders").delete().eq("id", id);
        if (error) return json({ error: error.message }, 400);
        return json({ ok: true });
      }
    }

    // ---------------- settings ----------------
    if (action === "settings") {
      if (req.method === "GET") {
        const { data, error } = await supabase.from("settings").select("*").eq("id", 1).maybeSingle();
        if (error) return json({ error: error.message }, 500);
        return json({ settings: data });
      }
      if (req.method === "PUT") {
        const body = await req.json();
        const allowed = [
          "store_name", "tagline_en", "tagline_bn", "bkash_number", "nagad_number",
          "delivery_inside_khulna", "delivery_outside_khulna",
          "whatsapp_number", "facebook_link", "logo_url",
          "telegram_chat_id", "telegram_chat_ids", "telegram_bot_token", "maintenance_mode",
        ];
        const fields: Record<string, unknown> = {};
        for (const k of allowed) {
          if (k in (body ?? {})) fields[k] = body[k];
        }
        const { data, error } = await supabase.from("settings").update(fields).eq("id", 1).select().single();
        if (error) return json({ error: error.message }, 400);
        return json({ settings: data });
      }
    }

    // ---------------- visitors ----------------
    if (action === "visitors" && req.method === "GET") {
      const { data, error } = await supabase
        .from("visitors")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(300);
      if (error) return json({ error: error.message }, 500);

      const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
      const todayCount = (data as Array<{ created_at: string }>).filter((v) =>
        new Date(v.created_at).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" }) === today
      ).length;
      return json({ visitors: data, today_count: todayCount });
    }

    // ---------------- dashboard stats ----------------
    if (action === "stats" && req.method === "GET") {
      const [ordersRes, productsRes, visitorsRes] = await Promise.all([
        supabase.from("orders").select("id, total, status, created_at"),
        supabase.from("products").select("id, name, stock, price"),
        supabase.from("visitors").select("id, created_at, device, city, country"),
      ]);
      if (ordersRes.error || productsRes.error || visitorsRes.error) {
        return json({ error: ordersRes.error?.message || productsRes.error?.message || visitorsRes.error?.message }, 500);
      }

      const orders = ordersRes.data ?? [];
      const products = productsRes.data ?? [];
      const visitors = visitorsRes.data ?? [];
      const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });

      const validOrders = orders.filter((o) => o.status !== "cancelled");
      const totalSales = validOrders.reduce((s, o) => s + (o.total || 0), 0);
      const visitorsToday = visitors.filter(
        (v) => new Date(v.created_at).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" }) === today
      ).length;

          // ---------------- customers (people who signed in with Google) ----------------
    if (action === "customers" && req.method === "GET") {
      // deno-lint-ignore no-explicit-any
      const users: any[] = [];
      for (let page = 1; page <= 10; page++) {
        const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
        if (error) return json({ error: error.message }, 500);
        users.push(...data.users);
        if (data.users.length < 200) break;
      }
      const { data: orders } = await supabase
        .from("orders")
        .select("user_id, total, status")
        .not("user_id", "is", null);
      const stats = new Map<string, { count: number; spent: number }>();
      for (const o of (orders ?? []) as Array<{ user_id: string; total: number; status: string }>) {
        const s = stats.get(o.user_id) ?? { count: 0, spent: 0 };
        s.count += 1;
        if (o.status !== "cancelled") s.spent += Number(o.total) || 0;
        stats.set(o.user_id, s);
      }
      const customers = users
        .map((u) => ({
          id: u.id,
          email: u.email ?? "",
          name: u.user_metadata?.full_name || u.user_metadata?.name || "",
          avatar: u.user_metadata?.avatar_url || u.user_metadata?.picture || "",
          provider: u.app_metadata?.provider ?? "",
          created_at: u.created_at,
          last_sign_in_at: u.last_sign_in_at ?? null,
          orders: stats.get(u.id)?.count ?? 0,
          spent: stats.get(u.id)?.spent ?? 0,
        }))
        .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
      return json({ customers });
    }

      // last 7 days sales chart (Dhaka dates)
      const chart: Array<{ day: string; sales: number }> = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(Date.now() - i * 86400000).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
        chart.push({
          day: d,
          sales: validOrders
            .filter((o) => new Date(o.created_at).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" }) === d)
            .reduce((s, o) => s + (o.total || 0), 0),
        });
      }

      const recentOrders = (await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(8)).data;

      const lowStock = products.filter((p) => p.stock <= 5);

      return json({
        total_sales: totalSales,
        total_orders: orders.length,
        pending_orders: orders.filter((o) => o.status === "pending").length,
        total_products: products.length,
        visitors_today: visitorsToday,
        chart,
        recent_orders: recentOrders ?? [],
        low_stock: lowStock,
        top_cities: Object.entries(
          visitors.reduce<Record<string, number>>((acc, v) => {
            const key = `${v.city || "Unknown"}, ${v.country || "Unknown"}`;
            acc[key] = (acc[key] || 0) + 1;
            return acc;
          }, {})
        ).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([city, count]) => ({ city, count })),
      });
    }

    return json({ error: "Unknown admin action requested" }, 404);
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : "Unknown error" }, 500);
  }
});
