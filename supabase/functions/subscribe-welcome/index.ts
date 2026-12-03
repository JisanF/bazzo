import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
  "X-Bazzo-Function": "subscribe-welcome",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const body = await req.json();
    const email = String(body?.email ?? "").trim().toLowerCase();
    if (!EMAIL_RE.test(email) || email.length > 254) {
      return json({ error: "Please enter a valid email address." }, 400);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { error: insertError } = await supabase
      .from("email_subscribers")
      .insert({ email });
    if (insertError && insertError.code !== "23505") {
      return json({ error: "Could not subscribe right now. Please try again." }, 500);
    }

    // Kit (ConvertKit) — subscribes the address so the welcome sequence configured
    // in the Kit account sends the eye-catching welcome email. Add the API key as
    // the KIT_API_KEY secret to enable it; until then signup still succeeds.
    const kitKey = Deno.env.get("KIT_API_KEY");
    let kitSynced = false;
    if (kitKey) {
      try {
        const res = await fetch("https://api.kit.com/v4/subscribers", {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-Kit-Api-Key": kitKey },
          body: JSON.stringify({ email }),
        });
        kitSynced = res.ok;
      } catch {
        // Kit sync is best-effort; the subscriber is already saved.
      }
    }

    return json({ ok: true, kit_synced: kitSynced });
  } catch {
    return json({ error: "Could not subscribe right now. Please try again." }, 500);
  }
});
