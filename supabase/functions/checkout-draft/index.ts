import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
  "X-Bazzo-Function": "checkout-draft",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}

// Same abuse counter as the other functions. true = too many. Fails open.
async function tooMany(supabase: ReturnType<typeof createClient>, key: string, max: number, windowSeconds: number): Promise<boolean> {
  try {
    const { data, error } = await supabase.rpc("rate_limit_hit", { p_key: key, p_max: max, p_window_seconds: windowSeconds });
    return !error && data === true;
  } catch {
    return false;
  }
}

function ipOf(req: Request): string {
  return (req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim().slice(0, 64);
}

const clean = (v: unknown, max: number) =>
  String(typeof v === "string" ? v : "").replace(/\p{Cc}/gu, " ").trim().slice(0, max);

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const body = await req.json();
    const phone = clean(body?.phone, 20).replace(/[\s-]/g, "");
    const address = clean(body?.address, 500);
    const district = clean(body?.district, 80);
    const items = Array.isArray(body?.items) ? body.items.slice(0, 30) : [];

    // Only real-looking attempts are kept: valid Bangladesh mobile, a proper address, something in the cart.
    if (!/^01[3-9]\d{8}$/.test(phone) || address.length < 10 || !district || items.length === 0) {
      return json({ ok: true, skipped: true });
    }

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    // Generous: many Bangladeshi phones share one IP. A draft is re-saved as the customer types.
    if (await tooMany(supabase, `draft-ip:${ipOf(req)}`, 120, 3600) || await tooMany(supabase, `draft-phone:${phone}`, 60, 3600)) {
      return json({ ok: true, skipped: true });
    }

    // Names and prices come from the database, never from the browser.
    const ids = [...new Set(items.map((i: { id?: unknown }) => String(i?.id ?? "")))].filter(Boolean);
    const { data: products } = await supabase.from("products").select("id, name, price").in("id", ids);
    if (!products || products.length === 0) return json({ ok: true, skipped: true });
    const byId = new Map(products.map((p: { id: string; name: string; price: number }) => [p.id, p]));
    const lines: { name: string; quantity: number }[] = [];
    let total = 0;
    for (const i of items) {
      const p = byId.get(String(i?.id ?? ""));
      if (!p) continue;
      const quantity = Math.min(99, Math.max(1, Math.floor(Number(i?.quantity) || 1)));
      lines.push({ name: p.name, quantity });
      total += p.price * quantity;
    }
    if (lines.length === 0) return json({ ok: true, skipped: true });

    const { data: existing } = await supabase.from("abandoned_checkouts").select("status, alerted_at").eq("phone", phone).maybeSingle();
    // Already told you about this phone in the last 24 hours: do not spam.
    if (existing?.status === "alerted" && existing.alerted_at && Date.now() - new Date(existing.alerted_at).getTime() < 24 * 3600 * 1000) {
      return json({ ok: true, skipped: true });
    }

    const row = {
      phone, address, district, items: lines, total,
      device: clean(body?.device, 120),
      place: clean(body?.location, 120),
      ip: ipOf(req) === "unknown" ? "" : ipOf(req),
      status: "waiting",
      updated_at: new Date().toISOString(),
      // A new visit (first time, or after an earlier alert/order) starts a fresh draft.
      ...(existing && existing.status === "waiting" ? {} : { created_at: new Date().toISOString() }),
    };
    const { error } = await supabase.from("abandoned_checkouts").upsert(row, { onConflict: "phone" });
    if (error) {
      console.error("draft save failed", error.message);
      return json({ ok: false }, 500);
    }
    return json({ ok: true });
  } catch (err) {
    console.error("checkout-draft crashed", err);
    return json({ ok: false }, 500);
  }
});
