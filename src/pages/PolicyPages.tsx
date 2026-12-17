import { Reveal } from '../components/Reveal';

type Section = { t: string; a: string };

function PolicyPage({ title, sections }: { title: string; sections: Section[] }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-4xl font-black text-ink">{title}</h1>
      <p className="mt-2 text-sm text-neutral-400">Last updated: December 2026</p>
      <div className="mt-8 space-y-8">
        {sections.map((s, i) => (
          <Reveal variant="fade" key={s.t} delay={i * 40}>
            <div>
              <h2 className="text-lg font-black text-ink">{s.t}</h2>
              <p className="mt-2 leading-relaxed text-neutral-600">{s.a}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

const REFUND_SECTIONS: Section[] = [
  {
    t: '7-Day Easy Return',
    a: 'If a product is damaged, defective, or not what you ordered, you can return it within 7 days of receiving it. The item must be unused and in its original packaging with all tags attached.',
  },
  {
    t: '100% Refund Guarantee',
    a: 'Receive a fake or significantly different product? We refund 100% of your money — no questions, no hassle. Every item is checked before dispatch, but if something slips through, you are fully covered.',
  },
  {
    t: 'How to Request a Refund',
    a: 'Call or WhatsApp us at 01344224546 within 5 days, With your order details and a photo of the product. Our team responds within 24 hours.',
  },
  {
    t: 'How You Get Your Money Back',
    a: 'Choose whatever is easiest for you: a replacement product, or a refund through bKash / Nagad / bank transfer. Refunds are processed within 3 working days after we receive the returned item.',
  },
  {
    t: 'What Cannot Be Returned',
    a: 'Used, washed, or intentionally damaged products, and opened cosmetics or food items for safety reasons cannot be returned. Perishable groceries can only be returned if spoiled or damaged on arrival.',
  },
];

export function RefundPolicyPage() {
  return <PolicyPage title="Refund Policy" sections={REFUND_SECTIONS} />;
}

const TERMS_SECTIONS: Section[] = [
  {
    t: 'Using Bazzo',
    a: 'By placing an order on Bazzo, you agree to these terms. You confirm that the information you provide (phone number, address, payment details) is accurate and that you are authorised to use the payment method you choose.',
  },
  {
    t: 'Orders & Prices',
    a: 'All prices are shown in Bangladeshi Taka and may change without notice. An order is confirmed only after our team calls you. If a product becomes unavailable after you order, we cancel it and refund any amount you paid.',
  },
  {
    t: 'Payment',
    a: 'We accept Cash on Delivery and manual bKash / Nagad send money. For mobile payments, your order is processed after the payment screenshot is verified. We never ask for your PIN, OTP, or account password.',
  },
  {
    t: 'Delivery',
    a: 'Delivery is all across Bangladesh and usually takes 24-72 hours (next day inside Khulna). Deliveries may take longer during holidays or extreme weather. Someone must be available at the address to receive the order.',
  },
  {
    t: 'Returns & Refunds',
    a: 'Returns and refunds follow our Refund Policy. In short: unused products in original condition can be returned within 2-4 days, and fake or wrong items are refunded 100%.',
  },
  {
    t: 'Fair Use',
    a: 'Repeated fake orders, abusive behaviour towards our delivery or support team, or attempts to misuse the platform may lead to order refusal without notice.',
  },
];

export function TermsPage() {
  return <PolicyPage title="Terms & Conditions" sections={TERMS_SECTIONS} />;
}

const SOURCING_SECTIONS: Section[] = [
  {
    t: 'product source',
    a: 'We buy directly from factories and authorised manufacturers — not from third-party agents or middlemen. Removing every middle layer is the single biggest reason our prices stay low.',
  },
  {
    t: 'Why Our Cost Is So Low',
    a: 'A typical product passes through 3-4 agents before reaching a shop, and each one adds a margin. We skip all of them: factory to our warehouse to your door. We also buy in bulk, which unlocks factory-level pricing that small sellers cannot get.',
  },
  {
    t: '100% Authentic, Always',
    a: 'Buying factory-direct means there is no room for counterfeits to sneak in. Every batch is checked at our warehouse before it goes live on the site, and we only work with manufacturers who can prove their products are genuine.',
  },
  {
    t: 'The Savings Go to You',
    a: 'Lower sourcing cost does not go into extra margins — it goes into the price tag you see. Same authentic product, factory-level price. That is the Bazzo promise.',
  },
];

export function SourcingPage() {
  return <PolicyPage title="Our Sourcing — Why Prices Are So Low" sections={SOURCING_SECTIONS} />;
}

const SHIPPING_SECTIONS: Section[] = [
  { t: 'Where We Deliver', a: 'We deliver all across Bangladesh from our base in Khulna.' },
  { t: 'Delivery Time', a: 'Delivery usually takes 24-72 hours, and next day inside Khulna. It can take longer during holidays, extreme weather or supplier delays. We will confirm the timing when we confirm your order.' },
  { t: 'Delivery Charges', a: 'The delivery charge is shown at checkout before you place the order: ৳60 inside Khulna and ৳130 outside Khulna. Delivery charges are non-refundable.' },
  { t: 'Receiving Your Order', a: 'Someone must be available at the address to receive the order. Please keep your phone on, because our delivery partner may call you. For Cash on Delivery, please keep the exact amount ready.' },
  { t: 'Damaged or Wrong Items', a: 'Check your parcel at delivery. If an item is damaged or wrong, contact us within 4-5 days and see our Refund Policy.' },
];

export function ShippingPolicyPage() {
  return <PolicyPage title="Shipping & Delivery" sections={SHIPPING_SECTIONS} />;
}

const MARKETING_SECTIONS: Section[] = [
  {
    t: 'Advertise With Bazzo',
    a: 'Thousands of shoppers from all 64 districts visit Bazzo every month. Put your brand in front of them through homepage banners, sponsored product placements, and featured spots in our offer strips.',
  },
  {
    t: 'Sponsorship & Collaboration',
    a: 'We partner with brands, event organisers, content creators, and local businesses for sponsorships, giveaways, and joint campaigns. If your audience matches ours, let us build something together.',
  },
  {
    t: 'What You Get',
    a: 'Clear placement packages with fixed pricing, visibility reports for every campaign, and a team that treats your budget like our own. Packages are available for every budget size.',
  },
  {
    t: 'Talk to Us',
    a: 'Call or WhatsApp 01344224546, email bazzobd@gmail.com, or message us on Facebook or TikTok @bazzobd. Tell us your goal and budget — we will send a proposal within 24 hours.',
  },
];

export function MarketingPage() {
  return <PolicyPage title="Marketing & Sponsorship" sections={MARKETING_SECTIONS} />;
}
