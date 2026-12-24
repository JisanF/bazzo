import { createClient } from "npm:@supabase/supabase-js@2.57.4";

// Called every 5 minutes by the database scheduler (pg_cron). It is safe to call by anyone:
// it only sends alerts for drafts that are due, and each draft can only be claimed once.
Deno.serve(async () => {
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const respond = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

  try {
    const { data: due, error } = await supabase.rpc("claim_abandoned_checkouts");
    if (error) { console.error("claim failed", error.message); return respond({ ok: false }, 500); }
    if (!due || due.length === 0) return respond({ ok: true, sent: 0 });

    let token = Deno.env.get("TELEGRAM_BOT_TOKEN") || "";
    const chatIds: string[] = [];
    const { data: config } = await supabase
      .from("settings").select("telegram_bot_token, telegram_chat_id, telegram_chat_ids").eq("id", 1).maybeSingle();
    if (config?.telegram_bot_token) token = config.telegram_bot_token;
    const primary = String(config?.telegram_chat_id || Deno.env.get("TELEGRAM_CHAT_ID") || "").trim();
    if (primary) chatIds.push(primary);
    for (const extra of String(config?.telegram_chat_ids || "").split(/[\s,;]+/)) {
      const id = extra.trim();
      if (id && !chatIds.includes(id)) chatIds.push(id);
    }

    let sent = 0;
    for (const r of due as Array<Record<string, unknown>>) {
      const items = (Array.isArray(r.items) ? r.items : []) as Array<{ name: string; quantity: number }>;
      const when = new Date(String(r.updated_at)).toLocaleString("en-GB", {
        timeZone: "Asia/Dhaka", hour12: true, day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit",
      });
      const text =
        `🕒 Left checkout without ordering\nPhone: ${r.phone}\nAddress: ${r.address}, ${r.district}\nProducts:\n` +
        (items.map((i) => `${i.name} x${i.quantity}`).join("\n") || "-") +
        `\nTotal: ৳${r.total}` +
        (r.device ? `\n📱 Device: ${r.device}` : "") +
        (r.place ? `\n📍 Location: ${r.place} (by IP, approximate)` : "") +
        (r.ip ? `\n🌐 IP: ${r.ip}` : "") +
        `\nFilled in: ${when}\n👉 Call or WhatsApp this customer to finish the order.`;

      let delivered = false;
      if (token) {
        for (const chatId of chatIds) {
          try {
            const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ chat_id: chatId, text }),
              signal: AbortSignal.timeout(8000),
            });
            if (res.ok) delivered = true;
          } catch { /* try the next chat */ }
        }
      }
      if (delivered) sent++;
      else await supabase.from("abandoned_checkouts").update({ status: "waiting" }).eq("phone", String(r.phone)); // try again in 5 min
    }
    return respond({ ok: true, sent });
  } catch (err) {
    console.error("checkout-alerts crashed", err);
    return respond({ ok: false }, 500);
  }
});
