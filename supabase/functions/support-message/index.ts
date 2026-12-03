import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
  "X-Bazzo-Function": "support-message",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const body = await req.json();
    const name = String(body?.name ?? "").trim().slice(0, 100);
    const phone = String(body?.phone ?? "").replace(/[\s-]/g, "").slice(0, 20);
    const message = String(body?.message ?? "").trim().slice(0, 1000);

    if (!name || !phone || !message) return json({ error: "Please fill in your name, phone, and message." }, 400);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    let token = Deno.env.get("TELEGRAM_BOT_TOKEN") || "";
    const chatIds: string[] = [];
    try {
      const { data: config } = await supabase
        .from("settings")
        .select("telegram_bot_token, telegram_chat_id, telegram_chat_ids")
        .eq("id", 1)
        .maybeSingle();
      if (config?.telegram_bot_token) token = config.telegram_bot_token;
      const primary = String(config?.telegram_chat_id || Deno.env.get("TELEGRAM_CHAT_ID") || "").trim();
      if (primary) chatIds.push(primary);
      for (const extra of String(config?.telegram_chat_ids || "").split(/[\s,;]+/)) {
        const id = extra.trim();
        if (id && !chatIds.includes(id)) chatIds.push(id);
      }
    } catch {
      // Settings lookup is best-effort; env fallbacks still apply.
    }

    if (!token || chatIds.length === 0) {
      return json({ ok: true, delivered: false });
    }

    const dhaka = new Date().toLocaleString("en-GB", {
      timeZone: "Asia/Dhaka", hour12: true, day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit",
    });
    const text = `💬 Support Message on Bazzo\nName: ${name}\nPhone: ${phone}\nMessage: ${message}\nTime: ${dhaka}`;

    let delivered = false;
    for (const chatId of chatIds) {
      try {
        const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: chatId, text }),
        });
        if (response.ok) delivered = true;
      } catch {
        // Keep trying other recipients.
      }
    }

    return json({ ok: true, delivered });
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : "Unknown error" }, 500);
  }
});
