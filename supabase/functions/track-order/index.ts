import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
  "X-Bazzo-Function": "track-order",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}


// Simple abuse protection: counts hits per key in the database (see rate_limit_hit). true = too many, block it.
// Fails open: if the check itself breaks, real customers are never blocked.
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

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });

  try {
    const phone = (new URL(req.url).searchParams.get("phone") || "").replace(/[\s-]/g, "");

    if (!/^01[3-9]\d{8}$/.test(phone)) {
      return json({ error: "Please enter a valid 11-digit Bangladeshi mobile number" }, 400);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    if (await tooMany(supabase, `track-ip:${ipOf(req)}`, 60, 3600) || await tooMany(supabase, `track-phone:${phone}`, 30, 3600)) {
      return json({ error: "Too many lookups. Please try again later." }, 429);
    }

    const { data, error } = await supabase
      .from("orders")
      .select("order_code, customer_name, items, subtotal, delivery_charge, total, payment_method, status, created_at")
      .eq("phone", phone)
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) return json({ error: "Could not load your orders. Please try again." }, 500);
    return json({ orders: data ?? [] });
  } catch (err) {
    console.error("track-order failed", err);
    return json({ error: "Could not load your orders. Please try again." }, 500);
  }
});
