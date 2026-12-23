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

async function logBrevoError(stage: string, response: Response) {
  const details = await response.text().catch(() => "Unable to read Brevo error response");
  console.error(`Brevo ${stage} failed`, { status: response.status, details });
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

    // Stops people using the form to send welcome emails to strangers.
    if (await tooMany(supabase, `subscribe-ip:${ipOf(req)}`, 10, 3600)) {
      return json({ error: "Too many attempts. Please try again later." }, 429);
    }

    const { error: insertError } = await supabase
      .from("email_subscribers")
      .insert({ email });
    if (insertError?.code === "23505") {
      return json({ ok: true, already_subscribed: true, email_sent: false });
    }
    if (insertError) {
      return json({ error: "Could not subscribe right now. Please try again." }, 500);
    }

    const brevoKey = Deno.env.get("BREVO_API_KEY");
    const senderEmail = Deno.env.get("BREVO_SENDER_EMAIL");
    const listId = Number(Deno.env.get("BREVO_LIST_ID"));
    if (!brevoKey || !senderEmail || !Number.isInteger(listId) || listId <= 0) {
      console.error("Brevo welcome email is not configured correctly");
      return json({ ok: true, email_sent: false });
    }

    const headers = {
      "Content-Type": "application/json",
      "api-key": brevoKey,
    };

    const contactResponse = await fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers,
      body: JSON.stringify({
        email,
        listIds: [listId],
        updateEnabled: true,
      }),
    });
    if (!contactResponse.ok) {
      await logBrevoError("contact sync", contactResponse);
      return json({ ok: true, email_sent: false });
    }

    const emailResponse = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers,
      body: JSON.stringify({
        sender: { name: "Bazzo", email: senderEmail },
        to: [{ email }],
        subject: "Welcome to the Bazzo Family!",
        htmlContent: `
          <div style="margin:0;background:#fff8f2;padding:32px 16px;font-family:Arial,sans-serif;color:#171717">
            <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #fed7aa;border-radius:20px;padding:32px;text-align:center">
              <img src="https://bazzo.new.tg/BAZZO.png" alt="Bazzo" style="width:180px;max-width:80%;height:auto;margin:0 auto 24px" />
              <h1 style="margin:0 0 12px;font-size:28px;color:#111111">Hey there, welcome to the family 😊</h1>
              <p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:#525252">Thanks for joining Bazzo. We will send you fresh offers and useful updates.</p>
              <a href="https://bazzo.new.tg/shop" style="display:inline-block;background:#f97316;color:#ffffff;text-decoration:none;border-radius:999px;padding:14px 28px;font-weight:700">Shop Now</a>
              <p style="margin:28px 0 0;font-size:12px;color:#737373">Reply unsubscribe to stop these emails.</p>
            </div>
          </div>
        `,
        textContent: "Hey there, welcome to the family 😊\n\nThanks for joining Bazzo.\n\nShop now: https://bazzo.new.tg/shop\n\nReply unsubscribe to stop these emails.",
      }),
    });
    if (!emailResponse.ok) {
      await logBrevoError("welcome email", emailResponse);
      return json({ ok: true, email_sent: false });
    }

    return json({ ok: true, email_sent: true });
  } catch (error) {
    console.error("Newsletter subscription failed", error);
    return json({ error: "Could not subscribe right now. Please try again." }, 500);
  }
});
