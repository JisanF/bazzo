import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useStore } from '../context/StoreContext';

/* Small black people walking on a white strip. Every so often one of them
   pops up a short "what are they doing" label.
   Footer.tsx already renders <FooterCrowd /> as the first child of <footer>. */

const EN = ['Visiting the site', 'Buying a product', 'Watching an item', 'Adding to cart', 'Paying with bKash', 'Tracking an order', 'Hunting a deal'];
const BN = ['সাইট ঘুরে দেখছেন', 'পণ্য কিনছেন', 'পণ্য দেখছেন', 'কার্টে যোগ করছেন', 'বিকাশে পেমেন্ট করছেন', 'অর্ডার ট্র্যাক করছেন', 'অফার খুঁজছেন'];

const W = '#fff';
const K = '#000';
const ACCENTS = ['#006a4e', '#f42a41', '#FB7C3C', '#f5b301', '#2563eb', '#7c3aed'];

type Look = {
  female: boolean;
  kid: boolean;
  head: 'short' | 'tupi' | 'bald' | 'bun' | 'hijab' | 'long';
  outfit: 'panjabi' | 'shirt' | 'lungi' | 'saree' | 'kameez' | 'cloak';
  beard: boolean;
  glasses: 0 | 1 | 2;
  bag: boolean;
  accent: string;
};

const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

// The "random person" function: every call makes a new Bangladeshi shopper
// (panjabi + tupi, lungi, saree, kameez, hijab, kids...). It is called again every time a person leaves the screen.
function randomLook(): Look {
  const female = Math.random() < 0.42;
  const kid = Math.random() < 0.12;
  const head = female ? pick<Look['head']>(['bun', 'bun', 'long', 'hijab', 'hijab']) : pick<Look['head']>(['short', 'short', 'tupi', 'tupi', 'bald']);
  const outfit = female
    ? head === 'hijab' && Math.random() < 0.5 ? 'cloak' : pick<Look['outfit']>(['saree', 'saree', 'kameez'])
    : pick<Look['outfit']>(['panjabi', 'panjabi', 'shirt', 'lungi']);
  return {
    female,
    kid,
    head,
    outfit,
    beard: !female && !kid && Math.random() < (head === 'tupi' ? 0.65 : 0.3),
    glasses: Math.random() < 0.3 ? (Math.random() < 0.5 ? 1 : 2) : 0,
    bag: Math.random() < 0.28,
    accent: pick(ACCENTS),
  };
}

function Person({ look, delay }: { look: Look; delay: number }) {
  const { head, outfit, accent } = look;
  const sw = { stroke: W, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <g transform={look.kid ? 'translate(0 120) scale(.74) translate(0 -120)' : undefined}>
      <g className="fc-bob" style={{ animationDelay: `${delay}s` }}>
        {/* behind the head */}
        {head === 'bun' && <circle cx="0" cy="-42" r="12" fill={K} {...sw} />}
        {head === 'hijab' && <path d="M-34,-6 C-34,-46 34,-46 34,-6 C34,30 40,60 40,80 L-40,80 C-40,60 -34,30 -34,-6Z" fill={K} {...sw} />}
        {head === 'long' && <path d="M-32,-6 C-32,-44 32,-44 32,-6 L34,66 L-34,66Z" fill={K} {...sw} />}

        {/* body */}
        <path d="M-50,120 C-50,52 -28,38 0,38 C28,38 50,52 50,120Z" fill={K} {...sw} />
        {outfit === 'panjabi' && (
          <g fill="none" {...sw}>
            <path d="M-12,40 L0,66 L12,40" stroke={accent} />
            <path d="M0,66 V100" />
            <circle cx="0" cy="78" r="1.6" fill={W} />
            <circle cx="0" cy="90" r="1.6" fill={W} />
            <path d="M-46,108 H46" stroke={accent} />
          </g>
        )}
        {outfit === 'shirt' && (
          <g fill="none" {...sw}>
            <path d="M-12,40 L0,58 L12,40" />
            <path d="M0,58 V120" />
            <path d="M-46,84 H46" strokeOpacity=".5" />
          </g>
        )}
        {outfit === 'lungi' && (
          <g fill="none" {...sw}>
            <path d="M-12,40 L0,56 L12,40" />
            <path d="M-49,82 H49" stroke={accent} />
            {[-30, -15, 0, 15, 30].map((x) => <path key={x} d={`M${x},82 V120`} strokeWidth="2" />)}
            <path d="M-49,100 H49" strokeWidth="2" />
          </g>
        )}
        {outfit === 'saree' && (
          <g fill="none" {...sw}>
            <path d="M-34,46 L38,112" stroke={accent} strokeWidth="9" />
            <path d="M-49,100 H49" />
            <path d="M-30,60 C-26,90 -30,110 -34,120" />
          </g>
        )}
        {outfit === 'kameez' && (
          <g fill="none" {...sw}>
            <path d="M-34,48 C-12,62 12,62 34,48" stroke={accent} strokeWidth="7" />
            <path d="M-28,58 C-24,86 -26,106 -30,120" />
          </g>
        )}
        {outfit === 'cloak' && <path d="M-26,50 C-12,66 12,66 26,50" fill="none" {...sw} />}

        {look.bag && (
          <g>
            <path d="M28,80 C28,68 42,68 42,80" fill="none" {...sw} strokeWidth="2.5" />
            <rect x="22" y="80" width="26" height="30" rx="3" fill={accent} {...sw} strokeWidth="2.5" />
          </g>
        )}

        {/* neck + head */}
        <rect x="-8" y="22" width="16" height="20" fill={K} {...sw} />
        <ellipse cx="0" cy="0" rx="27" ry="30" fill={K} {...sw} />
        {head === 'hijab' && <ellipse cx="0" cy="0" rx="22" ry="25" fill={K} {...sw} />}

        {/* headwear / hair */}
        {head === 'short' && <path d="M-27,-4 C-30,-40 30,-40 27,-4 C18,-22 -18,-22 -27,-4Z" fill={W} />}
        {head === 'tupi' && (
          <g>
            <path d="M-26,-14 C-26,-46 26,-46 26,-14 Z" fill={W} stroke={W} strokeWidth="3" strokeLinejoin="round" />
            <g fill={K}><circle cx="-12" cy="-22" r="2.4" /><circle cx="0" cy="-30" r="2.4" /><circle cx="12" cy="-22" r="2.4" /></g>
          </g>
        )}
        {head === 'long' && <path d="M-27,-4 C-30,-40 30,-40 27,-4 C18,-24 -18,-24 -27,-4Z" fill={W} />}
        {head === 'bun' && <path d="M-27,-4 C-30,-38 30,-38 27,-4" fill="none" {...sw} />}
        {look.female && head !== 'hijab' && <circle cx="0" cy="-16" r="2.2" fill={accent} />}

        {/* face */}
        {look.glasses === 2 ? (
          <path d="M-22,-6 H-4 V6 H-22Z M4,-6 H22 V6 H4Z M-4,-1 H4" fill={W} {...sw} />
        ) : look.glasses === 1 ? (
          <g fill="none" {...sw}><circle cx="-10" cy="-2" r="8" /><circle cx="10" cy="-2" r="8" /><path d="M-2,-2 H2" /></g>
        ) : (
          <g fill={W}><circle className="fc-blink" cx="-9" cy="-3" r="2.8" /><circle className="fc-blink" cx="9" cy="-3" r="2.8" /></g>
        )}
        <path d="M-8,12 Q0,20 8,12" fill="none" {...sw} />
        {look.beard && <path d="M-24,6 C-24,40 24,40 24,6 C14,24 -14,24 -24,6Z" fill={W} />}
      </g>
    </g>
  );
}

type Walker = { s: number; b: number; dur: number; dir: 1 | -1; row: number; look: Look };

// Market crowd: 3 rows (0 = front, standing on the line, 1 = middle, 2 = far and blurred).
// Most people are in front (clear), a few in the middle and far rows (blurred and faded).
const makeCrowd = (n: number): Walker[] =>
  Array.from({ length: n }, (_, i) => {
    const row = [0, 0, 1, 0, 2, 0, 1, 0, 0, 2][i % 10]; // 6 of 10 people are in front
    const r = (i * 0.618) % 1;
    return {
      row,
      s: [1.06, 0.86, 0.7][row] + r * 0.08,
      b: [0, 16 + r * 6, 32 + r * 8][row],
      dur: [30, 36, 42][row] + ((i * 3) % 7),
      dir: (i * 7) % 4 < 2 ? 1 : -1,
      look: randomLook(),
    };
  });

function useMedia(query: string) {
  const [match, setMatch] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return match;
}

export default function FooterCrowd() {
  const { lang } = useStore();
  const tags = lang === 'bn' ? BN : EN;

  const mobile = useMedia('(max-width: 639px)');
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const count = mobile ? 14 : 42;       // fewer people on phones
  const maxBubbles = mobile ? 1 : 3;   // and fewer labels at once
  const [crowd, setCrowd] = useState<Walker[]>(() => makeCrowd(42));
  const walkers = crowd.slice(0, count);
  // a person walks off the screen -> a brand new random person comes back
  const reroll = (i: number) => setCrowd((c) => c.map((w, k) => (k === i ? { ...w, look: randomLook() } : w)));

  const root = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLDivElement | null)[]>([]);
  const active = useRef<Set<number>>(new Set());
  const [inView, setInView] = useState(false);
  const [bubbles, setBubbles] = useState<Record<number, number>>({}); // walker index -> message index

  // Only animate while the footer is actually on screen (saves battery on phones).
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Random label scheduler: a random person, a random message, at random intervals.
  useEffect(() => {
    setBubbles({});
    active.current.clear();
    if (!inView || reduced) return;

    let alive = true;
    const timers = new Set<number>();
    const later = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
    };
    const centerOf = (el: HTMLDivElement | null) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return r.left + r.width / 2;
    };

    const pop = () => {
      if (!alive) return;
      const box = root.current?.getBoundingClientRect();
      if (box && !document.hidden && active.current.size < maxBubbles) {
        const edge = mobile ? 64 : 80;   // keep labels fully inside the screen
        const gap = mobile ? 140 : 130;  // keep labels from overlapping each other
        const taken = [...active.current].map((i) => centerOf(els.current[i])).filter((c): c is number => c !== null);
        const ok: number[] = [];
        for (let i = 0; i < count; i++) {
          if (active.current.has(i)) continue;
          const c = centerOf(els.current[i]);
          if (c === null || c < box.left + edge || c > box.right - edge) continue;
          if (taken.some((t) => Math.abs(t - c) < gap)) continue;
          ok.push(i);
        }
        if (ok.length) {
          const id = ok[Math.floor(Math.random() * ok.length)];
          const msg = Math.floor(Math.random() * EN.length);
          active.current.add(id);
          setBubbles((b) => ({ ...b, [id]: msg }));
          later(() => {
            active.current.delete(id);
            setBubbles((b) => {
              const n = { ...b };
              delete n[id];
              return n;
            });
          }, 3000 + Math.random() * 600);
        }
      }
      later(pop, (mobile ? 1800 : 1100) + Math.random() * 1500);
    };

    later(pop, 500);
    return () => {
      alive = false;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [inView, reduced, mobile, count, maxBubbles]);

  return (
    <section className="fc" aria-hidden="true">
      <style>{CSS}</style>
      <div ref={root} className={inView ? 'fc-walkers' : 'fc-walkers fc-paused'}>
        <div className="fc-ground" />
        {walkers.map((w, i) => {
          const msg = bubbles[i];
          const style = {
            '--s': w.s,
            '--b': w.b,
            zIndex: msg !== undefined ? 40 : Math.round(w.s * 10),
            animationDuration: `${(w.dur * (mobile ? 0.7 : 1)).toFixed(1)}s`,
            animationDelay: `-${(((i * 0.618) % 1) * w.dur).toFixed(2)}s`,
            animationDirection: w.dir > 0 ? 'normal' : 'reverse',
          } as CSSProperties;
          return (
            <div
              key={i}
              ref={(el) => {
                els.current[i] = el;
              }}
              className={`fc-walker fc-r${w.row}`}
              style={style}
              onAnimationIteration={(e) => { if (e.target === e.currentTarget) reroll(i); }}
            >
              {msg !== undefined && (
                <div className="fc-tag">
                  <span>{tags[msg]}</span>
                  <i />
                </div>
              )}
              <svg viewBox="-55 -56 110 176" style={{ transform: `scaleX(${w.dir})` }}>
                <Person look={w.look} delay={(i % 5) * 0.27} />
              </svg>
            </div>
          );
        })}
      </div>
    </section>
  );
}

const CSS = `
.fc{--w:62px;--k:1;--h:178px;position:relative;overflow:hidden;background:#fff;border-bottom:1px solid #ffedd5}
@media(max-width:639px){.fc{--w:44px;--k:.7;--h:130px}}
.fc-walkers{position:relative;height:var(--h);container-type:inline-size}
.fc-ground{display:none}
.fc-r1 svg{filter:blur(1px);opacity:.82}
.fc-r2 svg{filter:blur(2.2px);opacity:.55}
.fc-walker{position:absolute;left:0;bottom:calc(var(--b) * 1px * var(--k));width:calc(var(--w) * var(--s));animation:fcWalk linear infinite;will-change:transform}
.fc-walker svg{display:block;width:100%;height:auto;overflow:visible}
.fc-tag{position:absolute;left:50%;bottom:100%;margin-bottom:3px;display:flex;flex-direction:column;align-items:center;transform-origin:50% 100%;pointer-events:none;animation:fcPop .4s cubic-bezier(.34,1.56,.64,1) both,fcOut .3s ease-in 2.65s forwards}
.fc-tag span{white-space:nowrap;font-family:inherit;font-weight:700;font-size:10px;line-height:1;color:#fff;padding:5px 9px;border-radius:999px;background:linear-gradient(135deg,#FB7C3C,#E2540F);box-shadow:0 3px 10px rgba(249,106,31,.35)}
.fc-tag i{width:0;height:0;border-left:4px solid transparent;border-right:4px solid transparent;border-top:5px solid #E2540F}
.fc-bob{animation:fcBob .6s ease-out infinite;transform-box:fill-box}
.fc-blink{animation:fcBlink 4.5s infinite;transform-box:fill-box;transform-origin:center}
.fc-paused .fc-walker,.fc-paused .fc-bob,.fc-paused .fc-blink{animation-play-state:paused}
@keyframes fcWalk{from{transform:translate3d(-60px,0,0)}to{transform:translate3d(calc(100cqw + 20px),0,0)}}
@keyframes fcBob{0%,100%{transform:translateY(0)}40%{transform:translateY(-8px)}}
@keyframes fcPop{from{opacity:0;transform:translateX(-50%) scale(.3) translateY(8px)}to{opacity:1;transform:translateX(-50%) scale(1) translateY(0)}}
@keyframes fcOut{to{opacity:0;transform:translateX(-50%) scale(.85) translateY(-3px)}}
@keyframes fcBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
@media(prefers-reduced-motion:reduce){.fc-walker,.fc-bob,.fc-blink{animation:none}.fc-walker{left:calc(var(--s) * 28%)}}
`;
