import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
  "X-Bazzo-Function": "recent-activity",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// Privacy: strip everything personal. Only the district and product names leave the DB.
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });
  if (req.method !== "GET") return json({ error: "Method not allowed" }, 405);

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data, error } = await supabase
      .from("orders")
      .select("district, items, created_at")
      .order("created_at", { ascending: false })
      .limit(10);

    if (error) return json({ error: "unavailable" }, 500);

    const now = Date.now();
    const activity = (data ?? [])
      .filter((o: { created_at: string }) => now - new Date(o.created_at).getTime() < 24 * 60 * 60 * 1000)
      .map((o: { district: string; items: Array<{ name?: string }>; created_at: string }) => ({
        district: o.district,
        item: o.items?.[0]?.name ?? "",
        minutesAgo: Math.max(1, Math.round((now - new Date(o.created_at).getTime()) / 60000)),
      }))
      .filter((a: { item: string }) => a.item);

    return json({ activity });
  } catch {
    return json({ activity: [] });
  }
});
