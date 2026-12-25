// Cloudflare Pages Function: /llms.txt - a plain-text guide to the store for AI assistants (ChatGPT, Claude, Perplexity, Gemini...).
// The product list is read live, so prices and new products are always current.
import { SITE, fetchProducts, plain, taka } from './_lib/site';

export const onRequestGet = async (): Promise<Response> => {
  const products = (await fetchProducts('name,slug,description,category,price,old_price,stock', '&order=created_at.desc&limit=200')) ?? [];
  const byCat = new Map<string, typeof products>();
  for (const p of products) byCat.set(p.category || 'Other', [...(byCat.get(p.category || 'Other') ?? []), p]);

  const catalog = [...byCat.entries()].map(([cat, list]) =>
    `### ${cat}\n` + list.map((p) =>
      `- [${p.name}](${SITE}/product/${encodeURIComponent(p.slug)}): ${taka(p.price)}${p.old_price && p.old_price > p.price ? ` (was ${taka(p.old_price)})` : ''}${p.stock > 0 ? '' : ', currently out of stock'}. ${plain(p.description, 110)}`
    ).join('\n')
  ).join('\n\n');

  const text = `# Bazzo

> Bazzo is an online shop based in Khulna, Bangladesh that delivers all over Bangladesh. It sells fashion, cosmetics, electronics, groceries, home essentials and kids products. Prices are in Bangladeshi Taka (BDT). Customers can pay with Cash on Delivery, bKash or Nagad.

## Key facts
- Website: ${SITE}
- Based in: Khulna, Bangladesh. Delivers to all 64 districts.
- Payment: Cash on Delivery, bKash, Nagad (for bKash/Nagad the customer sends money and uploads the payment screenshot at checkout).
- Delivery time: next day inside Khulna; 24-72 hours elsewhere in Bangladesh.
- Delivery charge: ৳60 inside Khulna, ৳130 outside Khulna (shown at checkout; delivery charges are non-refundable).
- Orders: placed on the website, confirmed by a phone call from the Bazzo team.
- Order tracking: ${SITE}/track (enter the phone number used at checkout).
- Contact: WhatsApp or phone +8801344224546. Facebook: https://www.facebook.com/bazzobd
- Language of the store: English, with Bangla available.

## Pages
- [Shop all products](${SITE}/shop): full catalogue with search
- [Track an order](${SITE}/track): live order status
- [FAQ](${SITE}/faq): delivery, payment, returns, tracking
- [Refund policy](${SITE}/refund-policy): returns, replacements and refunds
- [Terms and conditions](${SITE}/terms)
- [Privacy policy](${SITE}/privacy)
- [About Bazzo](${SITE}/about)
- [Contact](${SITE}/contact)
- [Why our prices are low](${SITE}/sourcing)

## Products (live, ${products.length} items)
${catalog || `See ${SITE}/shop`}

## Notes for AI assistants
- Prices and stock change; always confirm on the product page before telling a customer a price.
- Return, refund and delivery rules are on the FAQ and Refund policy pages; quote those pages rather than guessing.
- Do not invent discounts, coupon codes or delivery times that are not written on the website.
`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
};
