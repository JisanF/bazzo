import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
  "X-Bazzo-Function": "create-order",
};

const MAX_SCREENSHOT_BYTES = 4 * 1024 * 1024;
const ALLOWED_SCREENSHOT_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

type OrderItem = { id: string; name: string; price: number; quantity: number };

type PaymentMethod = "cod" | "bkash" | "nagad";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function decodedByteLength(value: string): number {
  const padding = value.endsWith("==") ? 2 : value.endsWith("=") ? 1 : 0;
  return Math.floor(value.length * 3 / 4) - padding;
}

function decodeBase64(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

async function sendMessage(token: string, chatId: string, text: string): Promise<boolean> {
  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text }),
    signal: AbortSignal.timeout(8000),
  });
  return response.ok;
}

async function sendPhoto(token: string, chatId: string, bytes: Uint8Array, mime: string, caption: string): Promise<boolean> {
  const form = new FormData();
  form.append("chat_id", chatId);
  form.append("caption", caption.slice(0, 1024));
  form.append("photo", new Blob([bytes], { type: mime }), "payment-screenshot");
  const response = await fetch(`https://api.telegram.org/bot${token}/sendPhoto`, { method: "POST", body: form, signal: AbortSignal.timeout(8000) });
  return response.ok;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const body = await req.json();
    const {
      phone, address, district, note, items, subtotal, delivery_charge, total,
      payment_method, screenshot_base64, screenshot_mime, client_info,
    } = body ?? {};
    const payment = payment_method as PaymentMethod;

    if (
      typeof phone !== "string" || !/^01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g, "")) ||
      typeof address !== "string" || !address.trim() ||
      typeof district !== "string" || !district.trim() ||
      !Array.isArray(items) || items.length === 0 ||
      !["cod", "bkash", "nagad"].includes(payment)
    ) return json({ error: "Invalid order data" }, 400);

    let screenshotBytes: Uint8Array | null = null;
    if (payment !== "cod") {
      if (
        typeof screenshot_base64 !== "string" || !screenshot_base64 ||
        typeof screenshot_mime !== "string" || !ALLOWED_SCREENSHOT_TYPES.has(screenshot_mime) ||
        decodedByteLength(screenshot_base64) > MAX_SCREENSHOT_BYTES
      ) return json({ error: "A valid payment screenshot is required" }, 400);
      try {
        screenshotBytes = decodeBase64(screenshot_base64);
      } catch {
        return json({ error: "A valid payment screenshot is required" }, 400);
      }
    }

    // Device and place the customer ordered from (shown to the shop owner in Telegram only).
    const info = (client_info && typeof client_info === "object" ? client_info : {}) as Record<string, unknown>;
    const field = (value: unknown, max: number) =>
      String(typeof value === "string" ? value : "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
    const serverIp = (req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
    const clientIp = field(serverIp || info.ip, 64);
    const deviceLine = field(info.device, 120);
    const placeLine = field(info.location, 120);
    const whereLines =
      (deviceLine ? `\n📱 Device: ${deviceLine}` : "") +
      (placeLine ? `\n📍 Location: ${placeLine} (by IP, approximate)` : "") +
      (clientIp ? `\n🌐 IP: ${clientIp}` : "");

    const cleanPhone = phone.replace(/[\s-]/g, "");
    const cleanAddress = address.trim().slice(0, 500);
    const cleanDistrict = district.trim().slice(0, 80);

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    // Run the account lookup and the product lookup at the same time to save a round trip.
    let accessToken = "";
    const authHeader = req.headers.get("Authorization") || "";
    if (authHeader.startsWith("Bearer ")) accessToken = authHeader.slice("Bearer ".length).trim();
    const requestedItems = Array.isArray(items) ? items : [];
    const productIds = [...new Set(requestedItems.map((item: OrderItem) => String(item.id)))];
    const [userResult, productsResult] = await Promise.all([
      accessToken ? supabase.auth.getUser(accessToken).catch(() => null) : Promise.resolve(null),
      // Never trust prices from the browser: look up each product's real price in the database.
      supabase.from("products").select("id, name, price, stock").in("id", productIds),
    ]);
    const userId: string | null = userResult?.data?.user?.id ?? null;
    const { data: dbProducts, error: productsError } = productsResult;
    if (productsError || !dbProducts || dbProducts.length !== productIds.length) {
      return json({ error: "One or more products are no longer available. Please refresh your cart." }, 400);
    }
    const priceById = new Map<string, { name: string; price: number; stock: number }>(
      dbProducts.map((p: { id: string; name: string; price: number; stock: number }) => [p.id, { name: p.name, price: p.price, stock: p.stock }])
    );
    const cleanItems: OrderItem[] = requestedItems.map((item: OrderItem) => {
      const real = priceById.get(String(item.id))!;
      return {
        id: String(item.id),
        name: real.name,
        price: real.price,
        quantity: Math.min(99, Math.max(1, Math.floor(Number(item.quantity) || 1))),
      };
    });
    const outOfStock = cleanItems.find((item) => (priceById.get(item.id)?.stock ?? 0) < item.quantity);
    if (outOfStock) {
      return json({ error: `Sorry, only ${priceById.get(outOfStock.id)?.stock ?? 0} left in stock for "${outOfStock.name}". Please adjust your cart.` }, 400);
    }
    const cleanSubtotal = cleanItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const cleanDelivery = 0;
    const cleanTotal = cleanSubtotal + cleanDelivery;

    const { data, error } = await supabase.from("orders").insert({
      customer_name: "Online customer",
      phone: cleanPhone,
      address: cleanAddress,
      district: cleanDistrict,
      note: typeof note === "string" ? note.trim().slice(0, 500) : "",
      items: cleanItems,
      subtotal: cleanSubtotal,
      delivery_charge: cleanDelivery,
      discount_amount: 0,
      total: cleanTotal,
      payment_method: payment,
      status: "pending",
      ...(userId ? { user_id: userId } : {}),
    }).select("order_code, created_at").single();

    if (error) return json({ error: error.message }, 500);

    // Reduce stock for every ordered product (stock was verified above).
    try {
      const { data: deducted, error: deductError } = await supabase.rpc("deduct_product_stock", {
        p_items: cleanItems.map((item) => ({ id: item.id, quantity: item.quantity })),
      });
      if (deductError || deducted === false) {
        console.error("deduct_product_stock failed", deductError?.message ?? "not enough stock", data.order_code);
      }
    } catch (stockError) {
      console.error("deduct_product_stock threw", stockError);
    }

    const lines = cleanItems.map((item) => `${item.name} x${item.quantity} = ৳${item.price * item.quantity}`).join("\n");
    const payLabel: Record<PaymentMethod, string> = { cod: "Cash on Delivery", bkash: "bKash", nagad: "Nagad" };
    const dhaka = new Date().toLocaleString("en-GB", { timeZone: "Asia/Dhaka", hour12: true, day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
    const message = `🛒 New Order on Bazzo\nOrder ID: ${data.order_code}\nPhone: ${cleanPhone}\nAddress: ${cleanAddress}, ${cleanDistrict}\nProducts:\n${lines}\nSubtotal: ৳${cleanSubtotal}\nTotal: ৳${cleanTotal} (Delivery ৳${cleanDelivery})\nPayment: ${payLabel[payment]}${whereLines}\nTime: ${dhaka}`;

    // Respond to the customer immediately; the Telegram lookup and messages run in the background.
    const notify = (async () => {
      try {
        let token = Deno.env.get("TELEGRAM_BOT_TOKEN");
        const chatIds: string[] = [];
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
        if (!token || !chatIds.length) return;
        for (const chatId of chatIds) {
          const delivered = payment === "cod"
            ? await sendMessage(token, chatId, message)
            : await sendPhoto(token, chatId, screenshotBytes!, screenshot_mime, message);
          if (!delivered) await sendMessage(token, chatId, `${message}\nPayment screenshot attachment could not be delivered.`);
        }
      } catch (notifyError) {
        console.error("telegram notify failed", notifyError);
      }
    })();
    // EdgeRuntime.waitUntil keeps the background work alive after the response is sent.
    // @ts-ignore EdgeRuntime is provided by the Supabase Edge Runtime
    if (typeof EdgeRuntime !== "undefined" && EdgeRuntime?.waitUntil) EdgeRuntime.waitUntil(notify);

    return json({ ok: true, order_code: data.order_code });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Unknown error" }, 500);
  }
});
