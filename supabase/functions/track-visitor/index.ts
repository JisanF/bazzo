import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
  "X-Bazzo-Function": "track-visitor",
};

const COUNTRY_NAMES: Record<string, string> = {
  BD: "Bangladesh",
  IN: "India",
  US: "United States",
  GB: "United Kingdom",
  SA: "Saudi Arabia",
  AE: "United Arab Emirates",
  MY: "Malaysia",
  SG: "Singapore",
  PK: "Pakistan",
  AU: "Australia",
  CA: "Canada",
  DE: "Germany",
  IT: "Italy",
  JP: "Japan",
  CN: "China",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function sourceFromReferrer(referrer: unknown): string {
  if (typeof referrer !== "string" || !referrer.trim()) return "Direct";
  try {
    const host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, "");
    return host || "Direct";
  } catch {
    return referrer.trim().slice(0, 80) || "Unknown";
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const body = await req.json();
    const device = body?.device === "mobile" ? "mobile" : "desktop";
    const source = sourceFromReferrer(body?.referrer);
    let countryCode = (req.headers.get("CF-IPCountry") || "").toUpperCase();
    let country = COUNTRY_NAMES[countryCode] || (countryCode && countryCode !== "XX" ? countryCode : "");

    if (!country) {
      try {
        const geo = await fetch("https://ipapi.co/json/", {
          headers: { "User-Agent": "bazzo-visitor-tracking/1.0" },
        });
        if (geo.ok) {
          const data = await geo.json();
          countryCode = String(data.country_code || "").toUpperCase();
          country = String(data.country_name || "");
        }
      } catch {
        // The hosting country header remains the primary source.
      }
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // One notification per person: same country + source + device counts once.
    const { data: existing } = await supabase
      .from("visitors")
      .select("id")
      .eq("country", country || "Unknown")
      .eq("source", source)
      .eq("device", device)
      .limit(1);
    const isFirstOfKind = !existing || existing.length === 0;

    const { error: insertError } = await supabase.from("visitors").insert({
      country: country || "Unknown",
      country_code: countryCode,
      device,
      source,
    });
    if (insertError) return json({ error: insertError.message }, 500);

    if (isFirstOfKind) {
      try {
        const { data: config } = await supabase
          .from("settings")
          .select("telegram_bot_token, telegram_chat_id, telegram_chat_ids")
          .eq("id", 1)
          .maybeSingle();
        const token = config?.telegram_bot_token || Deno.env.get("TELEGRAM_BOT_TOKEN") || "";
        const chatIds: string[] = [];
        const primary = String(config?.telegram_chat_id || Deno.env.get("TELEGRAM_CHAT_ID") || "").trim();
        if (primary) chatIds.push(primary);
        for (const extra of String(config?.telegram_chat_ids || "").split(/[\s,;]+/)) {
          const id = extra.trim();
          if (id && !chatIds.includes(id)) chatIds.push(id);
        }
        if (token && chatIds.length) {
          const dhaka = new Date().toLocaleString("en-GB", {
            timeZone: "Asia/Dhaka", hour12: true, day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit",
          });
          const text = `👋 New visitor type on Bazzo\nCountry: ${country || "Unknown"}\nFound via: ${source}\nDevice: ${device}\nTime: ${dhaka}`;
          for (const chatId of chatIds) {
            await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ chat_id: chatId, text }),
            }).catch(() => {});
          }
        }
      } catch {
        // Visitor notification is best-effort and never blocks tracking.
      }
    }

    return json({ ok: true, first_of_kind: isFirstOfKind });
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : "Unknown error" }, 500);
  }
});
