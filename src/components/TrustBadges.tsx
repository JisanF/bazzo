import { useEffect, useState } from 'react';
import { Truck, ShieldCheck, RefreshCcw, PhoneCall } from 'lucide-react';

const BADGES = [
  { icon: Truck, en: 'Nationwide Delivery' },
  { icon: ShieldCheck, en: '100% Authentic Products' },
  { icon: RefreshCcw, en: '7-Day Easy Returns' },
  { icon: PhoneCall, en: 'Support -24Hour' },
];

/* Trust badges strip shown at the top of checkout. */
export function CheckoutTrustBadges() {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
      {BADGES.map(({ icon: Icon, en }) => (
        <div key={en} className="flex items-center gap-2.5 rounded-xl border border-mint-500/20 bg-mint-500/5 p-3">
          <Icon size={20} className="shrink-0 text-mint-600" />
          <span className="text-xs font-bold leading-tight text-ink">{en}</span>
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
  const t = useFlashLeft();
  const txt = `⚡ DAILY FLASH DEAL ENDS IN ${t}`;
    return (
    <div className="relative overflow-hidden bg-gradient-flame py-2.5 text-center">
      <style>{`
        @keyframes hbeat{0%,100%{transform:scale(1)}14%{transform:scale(1.1)}28%{transform:scale(1)}42%{transform:scale(1.06)}70%{transform:scale(1)}}
        @media (prefers-reduced-motion:reduce){.hbeat{animation:none!important}}
      `}</style>
      <span
        className="hbeat inline-block text-xs font-black tracking-widest text-white sm:text-sm"
        style={{ animation: 'hbeat 1.3s ease-in-out infinite' }}
      >
        {txt}
      </span>
    </div>
  );
}
