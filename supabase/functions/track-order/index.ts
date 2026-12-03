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

    const { data, error } = await supabase
      .from("orders")
      .select("order_code, customer_name, items, subtotal, delivery_charge, total, payment_method, status, created_at")
      .eq("phone", phone)
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) return json({ error: error.message }, 500);
    return json({ orders: data ?? [] });
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : "Unknown error" }, 500);
  }
});
