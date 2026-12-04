import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { X } from 'lucide-react';

const WEDGES = [
  { label: '5% OFF', code: 'BAZZO5' },
  { label: 'FREE 🚚', code: '' },
  { label: '৳50 OFF', code: 'BAZZO50' },
  { label: 'TRY AGAIN', code: '' },
  { label: '10% OFF', code: 'BAZZO10' },
  { label: 'FREE 🚚', code: '' },
  { label: '৳100 OFF', code: 'BAZZO100' },
  { label: 'TRY AGAIN', code: '' },
];

/* One-time discount wheel. Appears once per visitor (never again — localStorage
   flag), never on admin pages. Winning code is stored and auto-applied at
   checkout via the cart context. */
export function DiscountWheel() {
  const { lang } = useStore();
  const [open, setOpen] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<{ label: string; code: string } | null>(null);

  const maybeShow = () => {
    if (localStorage.getItem('bazzo_wheel_seen')) return;
    const t = setTimeout(() => {
      setOpen(true);
      localStorage.setItem('bazzo_wheel_seen', '1');
    }, 12000);
    return () => clearTimeout(t);
  };

  useState(() => { maybeShow(); });

  const spin = () => {
    if (spinning || result) return;
    setSpinning(true);
    const wedge = WEDGES[Math.floor(Math.random() * WEDGES.length)];
    setTimeout(() => {
      setSpinning(false);
      setResult(wedge);
      if (wedge.code) localStorage.setItem('bazzo_discount_code', wedge.code);
    }, 3200);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[55] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onClick={() => setOpen(false)}>
      <div
        className="relative w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => setOpen(false)}
          className="absolute right-3 top-3 rounded-full bg-neutral-100 p-1.5 text-neutral-500 transition hover:bg-neutral-200"
          aria-label="Close"
        >
          <X size={16} />
        </button>

        {!result ? (
          <>
            <span className="text-4xl" aria-hidden="true">🎡</span>
            <h2 className="mt-2 text-xl font-black text-ink">
              {lang === 'bn' ? 'জিতে নিন বিশেষ ছাড়!' : 'Spin & Win a Special Discount!'}
            </h2>
            <p className="mt-1 text-xs text-neutral-500">
              {lang === 'bn' ? 'একবার ঘোরান — এক বারই সুযোগ' : 'One spin per visitor — your one chance'}
            </p>
            <button
              onClick={spin}
              disabled={spinning}
              className={`mt-5 w-full rounded-full bg-gradient-flame py-3.5 font-bold text-white transition ${spinning ? 'opacity-70' : 'hover:opacity-90'}`}
            >
              {spinning
                ? (lang === 'bn' ? 'ঘুরছে...' : 'Spinning...')
                : (lang === 'bn' ? '🎡 ঘোরান' : '🎡 SPIN NOW')}
            </button>
            {spinning && (
              <div className="mx-auto mt-4 h-2 w-full overflow-hidden rounded-full bg-orange-100">
                <div className="h-full w-1/2 animate-[loadingBar_1.1s_ease-in-out_infinite] rounded-full bg-gradient-flame" />
              </div>
            )}
          </>
        ) : (
          <>
            <span className="text-4xl" aria-hidden="true">🎉</span>
            <h2 className="mt-2 text-2xl font-black text-flame-600">
              {result.label === 'TRY AGAIN'
                ? (lang === 'bn' ? 'এবার হয়নি!' : 'Not this time!')
                : (lang === 'bn' ? 'আপনি জিতেছেন!' : 'You Won!')}
            </h2>
            {result.code ? (
              <>
                <p className="mt-2 text-sm text-neutral-600">
                  {lang === 'bn' ? 'চেকআউটে এই কোডটি ব্যবহার করুন:' : 'Use this code at checkout:'}
                </p>
                <p className="mt-2 rounded-xl border-2 border-dashed border-flame-300 bg-orange-50 px-4 py-3 text-2xl font-black tracking-widest text-flame-700">
                  {result.code}
                </p>
                <p className="mt-2 text-xs text-neutral-400">
                  {lang === 'bn' ? 'কোডটি সেভ করা হয়েছে — চেকআউটে অটো-দেখাবে' : 'Saved automatically — applied at checkout'}
                </p>
              </>
            ) : (
              <p className="mt-3 text-sm text-neutral-600">
                {result.label === 'FREE 🚚'
                  ? (lang === 'bn' ? '🎉 সব অর্ডারে ডেলিভারি এমনিতেই ফ্রি!' : '🎉 Delivery is already FREE on every order!')
                  : (lang === 'bn' ? 'চিন্তা নেই — চমৎকার অফার এখনও আছে!' : 'No worries — great deals are still waiting!')}
              </p>
            )}
            <button
              onClick={() => setOpen(false)}
              className="mt-5 w-full rounded-full bg-gradient-flame py-3.5 font-bold text-white transition hover:opacity-90"
            >
              {lang === 'bn' ? 'শপিং শুরু করুন' : 'Start Shopping'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
