import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
  "X-Bazzo-Function": "support-message",
};

const MAX_FILE = 10 * 1024 * 1024; // 10 MB
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function telegram(
  token: string,
  method: string,
  fields: Record<string, string>,
  file?: { field: string; blob: File },
): Promise<boolean> {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  if (file) fd.append(file.field, file.blob, file.blob.name || "attachment");
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, { method: "POST", body: fd });
    return res.ok;
  } catch {
    return false;
  }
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
    // The website sends multipart (so a file can come along); plain JSON still works too.
    let phone = "";
    let message = "";
    let file: File | null = null;
    let device = "";
    let place = "";
    let ipField = "";
    const type = req.headers.get("content-type") ?? "";
    if (type.includes("multipart/form-data")) {
      const fd = await req.formData();
      phone = String(fd.get("phone") ?? "");
      message = String(fd.get("message") ?? "");
      device = String(fd.get("device") ?? "");
      place = String(fd.get("location") ?? "");
      ipField = String(fd.get("ip") ?? "");
      const f = fd.get("file");
      if (f instanceof File && f.size > 0) file = f;
    } else {
      const body = await req.json();
      phone = String(body?.phone ?? "");
      message = String(body?.message ?? "");
    }

    phone = phone.replace(/[\s-]/g, "").slice(0, 20);
    message = message.trim().slice(0, 1000);

    // The old version also demanded a "name", which the form never sends. That is why every message failed.
    if (phone.replace(/\D/g, "").length < 7 || !message) {
      return json({ error: "Please enter your phone number and message." }, 400);
    }

    if (file) {
      const okType = file.type.startsWith("image/") || file.type === "video/mp4" || file.type === "application/pdf";
      if (!okType) return json({ error: "Only photos, MP4 videos and PDF files are allowed." }, 400);
      if (file.size > MAX_FILE) return json({ error: "File is larger than 10 MB." }, 413);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    if (await tooMany(supabase, `support-ip:${ipOf(req)}`, 15, 3600)) {
      return json({ error: "Too many messages. Please try again later or reach us on WhatsApp." }, 429);
    }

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

    // Do not tell the customer "thank you" when nothing can reach you.
    if (!token || chatIds.length === 0) return json({ error: "Support inbox is not set up." }, 503);

    const dhaka = new Date().toLocaleString("en-GB", {
      timeZone: "Asia/Dhaka", hour12: true, day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit",
    });
    const attachLine = file ? `\n📎 Attachment: ${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)` : "";
    const clean = (v: string, max: number) => v.replace(/\p{Cc}/gu, " ").trim().slice(0, max);
    const ip = clean((req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for") || "").split(",")[0] || ipField, 64);
    const whereLines =
      (clean(device, 120) ? `\n📱 Device: ${clean(device, 120)}` : "") +
      (clean(place, 120) ? `\n📍 Location: ${clean(place, 120)} (by IP, approximate)` : "") +
      (ip ? `\n🌐 IP: ${ip}` : "");
    const text = `💬 Support Message on Bazzo\nPhone: ${phone}\nMessage: ${message}${attachLine}${whereLines}\nTime: ${dhaka}`;

    let delivered = false;
    let fileSent = false;
    for (const chatId of chatIds) {
      if (await telegram(token, "sendMessage", { chat_id: chatId, text })) delivered = true;

      if (file) {
        const kind = PHOTO_TYPES.includes(file.type) ? "photo" : file.type === "video/mp4" ? "video" : "document";
        const method = kind === "photo" ? "sendPhoto" : kind === "video" ? "sendVideo" : "sendDocument";
        const caption = `📎 ${phone}`;
        let ok = await telegram(token, method, { chat_id: chatId, caption }, { field: kind, blob: file });
        // Odd photo sizes can be refused as a photo; send as a plain file instead.
        if (!ok && kind !== "document") {
          ok = await telegram(token, "sendDocument", { chat_id: chatId, caption }, { field: "document", blob: file });
        }
        if (ok) fileSent = true;
      }
    }

    if (!delivered) return json({ error: "Could not reach Telegram." }, 502);
    return json({ ok: true, delivered, ...(file ? { fileSent } : {}) });
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : "Unknown error" }, 500);
  }
});
