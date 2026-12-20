import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
  "X-Bazzo-Function": "track-visitor",
};

function countryName(code: string): string {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) || code;
  } catch {
    return code;
  }
}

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
    let country = countryCode && countryCode !== "XX" && countryCode !== "T1" ? countryName(countryCode) : "";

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

    // Device details and city sent by the website (shown to the shop owner in the admin Visitors page).
    const info = (body?.client_info && typeof body.client_info === "object" ? body.client_info : {}) as Record<string, unknown>;
    const clean = (value: unknown, max: number) =>
      String(typeof value === "string" ? value : "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
    const city = clean(clean(info.location, 120).split(",")[0], 80);
    const deviceDetails = clean(info.device, 120);
    const placeParts = clean(info.location, 120).split(",").map((s) => s.trim());
const clientCountry = placeParts.length > 1 ? placeParts[placeParts.length - 1] : "";
if (clientCountry) {
  for (let a = 65; a <= 90; a++) {
    for (let b = 65; b <= 90; b++) {
      const code = String.fromCharCode(a, b);
      if (countryName(code) === clientCountry) {
        countryCode = code;
        country = clientCountry;
      }
    }
  }
}

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const baseRow = { country: country || "Unknown", country_code: countryCode, device, source };
    let { error: insertError } = await supabase.from("visitors").insert({
      ...baseRow,
      city: city || null,
      user_agent: deviceDetails || null,
    });
    if (insertError) {
      // Tracking must keep working even if the city / device columns are missing in the database.
      console.error("visitor insert with details failed:", insertError.message);
      ({ error: insertError } = await supabase.from("visitors").insert(baseRow));
    }
    if (insertError) {
      console.error("visitor insert failed:", insertError.message);
      return json({ error: insertError.message }, 500);
    }

    return json({ ok: true });
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : "Unknown error" }, 500);
  }
});
