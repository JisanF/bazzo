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

    // Brevo (Sendinblue) — adds the address to your Brevo contacts so the
    // welcome-email automation configured in the Brevo account takes over.
    // Add the key as the BREVO_API_KEY secret to enable it; until then
    // signup still succeeds and the address is saved in the database.
    const brevoKey = Deno.env.get("BREVO_API_KEY");
    let brevoSynced = false;
    if (brevoKey) {
      try {
        const res = await fetch("https://api.brevo.com/v3/contacts", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "api-key": brevoKey,
          },
          body: JSON.stringify({
            email,
            updateEnabled: true,
          }),
        });
        // Brevo returns 204 on create and 400 "already exists" — both are fine.
        brevoSynced = res.ok || res.status === 204;
      } catch {
        // Brevo sync is best-effort; the subscriber is already saved.
      }
    }

    return json({ ok: true, brevo_synced: brevoSynced });
  } catch {
    return json({ error: "Could not subscribe right now. Please try again." }, 500);
  }
});
