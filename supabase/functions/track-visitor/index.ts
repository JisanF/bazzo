import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
  "X-Bazzo-Function": "track-visitor",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

const FLAG_MAP: Record<string, string> = {
  BD: "🇧🇩", IN: "🇮🇳", US: "🇺🇸", GB: "🇬🇧", SA: "🇸🇦", AE: "🇦🇪", MY: "🇲🇾", SG: "🇸🇬",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const { page_url, device, user_agent } = await req.json();

    let ip = "Unknown";
    let country = "Unknown";
    let country_code = "";
    let city = "Unknown";
    try {
      const geo = await fetch("https://ipapi.co/json/", {
        headers: { "User-Agent": "bazzo-visitor-tracking/1.0" },
      });
      if (geo.ok) {
        const g = await geo.json();
        ip = g.ip || ip;
        country = g.country_name || country;
        country_code = (g.country_code || "").toUpperCase();
        city = g.city || city;
      }
    } catch {
      // keep Unknown placeholders; tracking must never break the storefront
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Telegram credentials saved by the admin in Settings take priority,
    // then fall back to platform secrets.
    let token = Deno.env.get("TELEGRAM_BOT_TOKEN");
    let chatId = Deno.env.get("TELEGRAM_CHAT_ID");
    try {
      const { data: cfg } = await supabase
        .from("settings")
        .select("telegram_bot_token, telegram_chat_id")
        .eq("id", 1)
        .maybeSingle();
      if (cfg?.telegram_bot_token) token = cfg.telegram_bot_token;
      if (cfg?.telegram_chat_id) chatId = cfg.telegram_chat_id;
    } catch {
      // settings lookup must never break visitor tracking
    }

    const { error: insertError } = await supabase.from("visitors").insert({
      ip, country, country_code, city, device, page_url, user_agent,
    });
    if (insertError) return json({ error: insertError.message }, 500);

    const dhaka = new Date().toLocaleString("en-GB", {
      timeZone: "Asia/Dhaka", hour12: true,
      day: "2-digit", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });

    const flag = FLAG_MAP[country_code] || "🏳️";
    const message =
`New Visitor on Bazzo
IP: ${ip}
Time: ${dhaka}
Country: ${country} ${flag}
City: ${city}
Device: ${device}
Page: ${page_url}`;

    if (token && chatId) {
      try {
        await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: chatId, text: message }),
        });
      } catch {
        // Telegram failure must not fail tracking
      }
    }

    return json({ ok: true });
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : "Unknown error" }, 500);
  }
});
