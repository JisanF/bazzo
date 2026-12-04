import { Truck, ShieldCheck, RefreshCcw, PhoneCall } from 'lucide-react';

const BADGES = [
  { icon: Truck, en: 'FREE Nationwide Delivery', bn: 'সারাদেশে ফ্রি ডেলিভারি' },
  { icon: ShieldCheck, en: '100% Authentic Products', bn: '১০০% আসল পণ্য' },
  { icon: RefreshCcw, en: '7-Day Easy Returns', bn: '৭ দিনের সহজ রিটার্ন' },
  { icon: PhoneCall, en: 'Support 9 AM - 10 PM', bn: 'সকাল ৯টা - রাত ১০টা সাপোর্ট' },
];

/* Trust badges strip shown at the top of checkout. */
export function CheckoutTrustBadges() {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
      {BADGES.map(({ icon: Icon, en, bn }) => (
        <div key={en} className="flex items-center gap-2.5 rounded-xl border border-mint-500/20 bg-mint-500/5 p-3">
          <Icon size={20} className="shrink-0 text-mint-600" />
          <span className="text-xs font-bold leading-tight text-ink">{bn}</span>
        </div>
      ))}
    </div>
  );
}

/* Glowing free-shipping announcement bar for the storefront. */
export function FreeShippingBar() {
  return (
    <div className="relative overflow-hidden bg-gradient-flame py-2">
      <div className="flex w-max animate-marquee items-center gap-12 text-xs font-black tracking-widest text-white sm:text-sm">
        {[0, 1].map((n) => (
          <div key={n} className="flex items-center gap-12">
            {['🚚 FREE DELIVERY EVERYWHERE IN BANGLADESH', '💳 CASH ON DELIVERY AVAILABLE', '⚡ ORDER TODAY — DELIVERED IN 24-72 HOURS'].map((txt) => (
              <span key={txt} className="flex items-center gap-3">
                {txt} <span className="h-1.5 w-1.5 rounded-full bg-white/70" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
