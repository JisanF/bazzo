import { useEffect, useState } from 'react';

interface Props {
  /** Target epoch ms */
  target: number;
  className?: string;
  boxClassName?: string;
}

export function Countdown({ target, className = '', boxClassName = '' }: Props) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const diff = Math.max(0, target - now);
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);

  const pad = (n: number) => String(n).padStart(2, '0');
  const boxes = [
    { v: pad(h), l: 'hrs' },
    { v: pad(m), l: 'min' },
    { v: pad(s), l: 'sec' },
  ];

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {boxes.map((b, i) => (
        <div key={b.l} className="flex items-center gap-2">
          {i > 0 && <span className="text-flame-500 font-bold animate-pulse">:</span>}
          <div className={`animate-glow flex min-w-[52px] flex-col items-center justify-center rounded-lg bg-gradient-flame py-1.5 text-white shadow-lg shadow-orange-300/30 ${boxClassName}`}>
            <span className="text-xl font-extrabold leading-none tabular-nums">{b.v}</span>
            <span className="text-[10px] uppercase tracking-wider text-white/80">{b.l}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
