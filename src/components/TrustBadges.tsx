import { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Truck, ShieldCheck, RefreshCcw, PhoneCall } from 'lucide-react';

const BADGES = [
  { icon: Truck, en: 'Nationwide Delivery', bn: 'সারাদেশে ডেলিভারি' },
  { icon: ShieldCheck, en: '100% Authentic Products', bn: '১০০% আসল পণ্য' },
  { icon: RefreshCcw, en: '7-Day Easy Returns', bn: '৭ দিনের সহজ রিটার্ন' },
  { icon: PhoneCall, en: 'Support -24Hour', bn: '২৪ ঘন্টা —সাপোর্ট' },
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

function useFlashLeft() {
  const left = () => {
    const off = 6 * 36e5, day = 864e5, now = Date.now(); // midnight in Dhaka (UTC+6)
    return Math.floor((now + off) / day + 1) * day - off - now;
  };
  const [ms, setMs] = useState(left);
  useEffect(() => { const id = setInterval(() => setMs(left()), 1000); return () => clearInterval(id); }, []);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(Math.floor(ms / 36e5))}:${p(Math.floor((ms % 36e5) / 6e4))}:${p(Math.floor((ms % 6e4) / 1e3))}`;
}

export function FreeShippingBar() {
  const { lang } = useStore();
  const t = useFlashLeft();
  const txt = lang === 'bn' ? `⚡ আজকের ফ্ল্যাশ ডিল শেষ হতে ${t}` : `⚡ DAILY FLASH DEAL ENDS IN ${t}`;
  return (
    <div className="relative overflow-hidden bg-gradient-flame py-2">
      <div className="flex w-max animate-marquee items-center gap-12 text-xs font-black tracking-widest text-white sm:text-sm">
        {[0, 1].map((n) => (
          <div key={n} className="flex items-center gap-12">
            {[0, 1, 2].map((k) => (
              <span key={k} className="flex items-center gap-3">
                {txt} <span className="h-1.5 w-1.5 rounded-full bg-white/70" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
