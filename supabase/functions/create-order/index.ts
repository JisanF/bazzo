import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const body = await req.json();
    const {
      customer_name, phone, address, district, note,
      items, subtotal, delivery_charge, total,
      payment_method, trx_id, screenshot_url,
    } = body ?? {};

    // Server-side validation at the boundary
    if (
      typeof customer_name !== "string" || !customer_name.trim() ||
      typeof phone !== "string" || !/^01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g, "")) ||
      typeof address !== "string" || !address.trim() ||
      typeof district !== "string" || !district.trim() ||
      !Array.isArray(items) || items.length === 0 ||
      !["cod", "bkash", "nagad", "rocket"].includes(payment_method)
    ) {
      return json({ error: "Invalid order data" }, 400);
    }

    const cleanItems: OrderItem[] = items.map((it: OrderItem) => ({
      id: String(it.id),
      name: String(it.name).slice(0, 200),
      price: Math.max(0, Math.floor(Number(it.price) || 0)),
      quantity: Math.min(99, Math.max(1, Math.floor(Number(it.quantity) || 1))),
    }));
    const cleanSubtotal = Math.max(0, Math.floor(Number(subtotal) || 0));
    const cleanDelivery = Math.max(0, Math.floor(Number(delivery_charge) || 0));
    const cleanTotal = Math.max(0, Math.floor(Number(total) || 0));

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
      // settings lookup must never block order creation
    }

    const { data, error } = await supabase
      .from("orders")
      .insert({
        customer_name: customer_name.trim().slice(0, 120),
        phone: phone.replace(/[\s-]/g, ""),
        address: address.trim().slice(0, 500),
        district: district.trim().slice(0, 80),
        note: typeof note === "string" ? note.trim().slice(0, 500) : "",
        items: cleanItems,
        subtotal: cleanSubtotal,
        delivery_charge: cleanDelivery,
        total: cleanTotal,
        payment_method,
        trx_id: typeof trx_id === "string" ? trx_id.trim().slice(0, 60) : null,
        screenshot_url: typeof screenshot_url === "string" ? screenshot_url.trim().slice(0, 500) : null,
        status: "pending",
      })
      .select("order_code, created_at")
      .single();

    if (error) return json({ error: error.message }, 500);

    const lines = cleanItems.map((i) => `${i.name} x${i.quantity} = ৳${i.price * i.quantity}`).join("\n");
    const payLabel = { cod: "Cash on Delivery", bkash: "bKash", nagad: "Nagad", rocket: "Rocket" }[payment_method as "cod"] || payment_method;
    const dhaka = new Date().toLocaleString("en-GB", {
      timeZone: "Asia/Dhaka", hour12: true,
      day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit",
    });

    const message =
`🛒 New Order on Bazzo
Order ID: ${data.order_code}
Name: ${customer_name}
Phone: ${phone}
Address: ${address}, ${district}
Products:
${lines}
Total: ৳${cleanTotal} (Delivery ৳${cleanDelivery})
Payment: ${payLabel}${trx_id ? `\nTrxID: ${trx_id}` : ""}
Time: ${dhaka}`;

    if (token && chatId) {
      try {
        await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: chatId, text: message }),
        });
      } catch {
        // order is already saved; Telegram is best-effort
      }
    }

    return json({ ok: true, order_code: data.order_code });
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : "Unknown error" }, 500);
  }
});
