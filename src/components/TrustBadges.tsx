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
  return {
    time: `${p(Math.floor(ms / 36e5))}:${p(Math.floor((ms % 36e5) / 6e4))}:${p(Math.floor((ms % 6e4) / 1e3))}`,
    left: ms / 864e5, // share of today that is still left (1 -> 0)
  };
}

const FLASH_CSS = `
.fd-mq{animation:fdMq 55s linear infinite}
.fd-sw{animation:fdSw 5s ease-in-out infinite}
@keyframes fdSw{0%,55%{transform:translateX(-120%) skewX(-20deg)}100%{transform:translateX(420%) skewX(-20deg)}}
@keyframes fdMq{to{transform:translateX(-50%)}}
.fd-hb{animation:fdHb 1.3s ease-in-out infinite}
@keyframes fdHb{0%,100%{transform:scale(1)}14%{transform:scale(1.14)}28%{transform:scale(1)}42%{transform:scale(1.07)}70%{transform:scale(1)}}
.fd-neon{animation:fdNeon 2.4s infinite}
@keyframes fdNeon{0%,100%{opacity:1}44%{opacity:1}46%{opacity:.7}48%{opacity:1}54%{opacity:.82}56%{opacity:1}}
@media (prefers-reduced-motion:reduce){.fd-mq,.fd-hb,.fd-neon,.fd-sw{animation:none}}
`;

/* Daily flash deal bar: black neon strip, big glowing countdown, beating HURRY badge, and a bar that shrinks as the day runs out. */
export function FreeShippingBar() {
  const { time, left } = useFlashLeft();
  const word = 'FLASH DEAL ⚡ TODAY ONLY 🔥 '.repeat(8);
  return (
    <div
      className="relative flex h-11 items-center justify-center gap-2.5 overflow-hidden bg-[#0a0a0a] shadow-[0_6px_22px_rgba(255,122,26,0.45)]"
      role="timer"
      aria-label={`Daily flash deal ends in ${time}`}
    >
      <style>{FLASH_CSS}</style>
      {/* faint scrolling words behind everything */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center">
        <div className="fd-mq flex shrink-0 whitespace-nowrap text-[20px] font-black tracking-[0.2em] text-[#ff8a2a]/[0.55]">
          <span className="pr-6">{word}</span>
          <span className="pr-6">{word}</span>
        </div>
      </div>
      {/* dark soft patch in the middle so the countdown stays easy to read over the moving words */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(10,10,10,0.92)_0%,rgba(10,10,10,0.75)_28%,transparent_62%)]" />
      {/* light sweep */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/5 overflow-hidden"><div className="fd-sw h-full w-full bg-gradient-to-r from-transparent via-white/25 to-transparent" /></div>
      <span className="fd-hb relative z-10 rounded-full bg-[#ffe24a] px-2.5 py-0.5 text-[10px] font-black tracking-[0.12em] text-[#8a2a00]">
        ⚡ HURRY
      </span>
      <span
        className="fd-neon relative z-10 text-[22px] font-black leading-none tabular-nums tracking-wider text-[#ffd08a]"
        style={{ textShadow: '0 0 6px #ff7a1a, 0 0 16px #ff7a1a, 0 0 28px rgba(255,122,26,.7)' }}
      >
        {time}
      </span>
      <span className="relative z-10 hidden text-[10px] font-extrabold tracking-[0.16em] text-white/80 min-[380px]:block">LEFT</span>
      {/* time-left bar */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 h-[3px] bg-gradient-to-r from-[#ff7a1a] to-[#ffe24a] shadow-[0_0_10px_#ffb066] transition-[width] duration-1000 ease-linear"
        style={{ width: `${Math.max(0, Math.min(1, left)) * 100}%` }}
      />
    </div>
  );
}
