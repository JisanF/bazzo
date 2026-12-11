import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useStore } from '../context/StoreContext';

/* Small black people walking on a white strip. Every so often one of them
   pops up a short "what are they doing" label.
   Footer.tsx already renders <FooterCrowd /> as the first child of <footer>. */

const EN = ['Visiting the site', 'Buying a product', 'Watching an item', 'Adding to cart', 'Paying with bKash', 'Tracking an order', 'Hunting a deal'];
const BN = ['সাইট ঘুরে দেখছেন', 'পণ্য কিনছেন', 'পণ্য দেখছেন', 'কার্টে যোগ করছেন', 'বিকাশে পেমেন্ট করছেন', 'অর্ডার ট্র্যাক করছেন', 'অফার খুঁজছেন'];

const W = '#fff';
const K = '#000';

function Person({ kind, delay }: { kind: number; delay: number }) {
  const stripes = kind === 1 || kind === 4;
  return (
    <g className="fc-bob" style={{ animationDelay: `${delay}s` }}>
      {kind === 0 && <circle cx="0" cy="-8" r="46" fill={K} stroke={W} strokeWidth="3" />}
      {kind === 2 && <path d="M-34,-6 C-34,-46 34,-46 34,-6 C34,30 40,60 40,80 L-40,80 C-40,60 -34,30 -34,-6Z" fill={K} stroke={W} strokeWidth="3" />}
      {kind === 4 && <circle cx="0" cy="-42" r="12" fill={K} stroke={W} strokeWidth="3" />}
      <path d="M-50,120 C-50,52 -28,38 0,38 C28,38 50,52 50,120Z" fill={K} stroke={W} strokeWidth="3" />
      {stripes && [58, 72, 86, 100].map((y) => <path key={y} d={`M-46,${y} H46`} stroke={W} strokeWidth="3" />)}
      {kind === 3 && <path d="M-14,40 L0,64 L14,40" fill="none" stroke={W} strokeWidth="3" />}
      <rect x="-8" y="22" width="16" height="20" fill={K} stroke={W} strokeWidth="3" />
      <ellipse cx="0" cy="0" rx="27" ry="30" fill={K} stroke={W} strokeWidth="3" />
      {kind === 1 && <path d="M-30,-4 C-34,-44 34,-44 30,-4 C22,-24 -22,-24 -30,-4Z" fill={W} />}
      {kind === 3 && <path d="M-30,-8 C-30,-44 30,-44 30,-8 Z M-34,-8 H46" fill={K} stroke={W} strokeWidth="3" />}
      {kind === 5 && <path d="M-26,8 C-24,34 24,34 26,8 C14,22 -14,22 -26,8Z" fill={W} />}
      {kind === 2 && <ellipse cx="0" cy="0" rx="22" ry="25" fill={K} stroke={W} strokeWidth="3" />}
      {kind === 1 || kind === 5 ? (
        <path d="M-22,-6 H-4 V6 H-22Z M4,-6 H22 V6 H4Z M-4,-1 H4" fill={W} stroke={W} strokeWidth="3" strokeLinejoin="round" />
      ) : kind === 0 || kind === 3 ? (
        <g fill="none" stroke={W} strokeWidth="3">
          <circle cx="-10" cy="-2" r="8" />
          <circle cx="10" cy="-2" r="8" />
          <path d="M-2,-2 H2" />
        </g>
      ) : (
        <g fill={W}>
          <circle className="fc-blink" cx="-9" cy="-3" r="2.8" />
          <circle className="fc-blink" cx="9" cy="-3" r="2.8" />
        </g>
      )}
      <path d="M-8,12 Q0,20 8,12" fill="none" stroke={W} strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

type Walker = { kind: number; s: number; b: number; dur: number; dir: 1 | -1 };

// s = size, b = height above the ground (back row is smaller and higher), dur = seconds to cross.
// Ordered front/back alternately, so slicing the first N (mobile) still looks balanced.
const WALKERS: Walker[] = [
  { kind: 1, s: 1.04, b: 3,  dur: 30, dir: 1 },
  { kind: 3, s: 0.8,  b: 20, dur: 44, dir: -1 },
  { kind: 0, s: 1.06, b: 0,  dur: 34, dir: -1 },
  { kind: 5, s: 0.78, b: 22, dur: 40, dir: 1 },
  { kind: 4, s: 1.02, b: 5,  dur: 29, dir: 1 },
  { kind: 2, s: 0.8,  b: 21, dur: 46, dir: -1 },
  { kind: 5, s: 1.05, b: 1,  dur: 32, dir: -1 },
  { kind: 0, s: 0.78, b: 20, dur: 38, dir: 1 },
  { kind: 3, s: 1,    b: 6,  dur: 38, dir: 1 },
  { kind: 4, s: 0.8,  b: 22, dur: 42, dir: -1 },
];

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
  const count = mobile ? 4 : 10;       // fewer people on phones
  const maxBubbles = mobile ? 1 : 3;   // and fewer labels at once
  const walkers = WALKERS.slice(0, count);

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
              className="fc-walker"
              style={style}
            >
              {msg !== undefined && (
                <div className="fc-tag">
                  <span>{tags[msg]}</span>
                  <i />
                </div>
              )}
              <svg viewBox="-55 -56 110 182" style={{ transform: `scaleX(${w.dir})` }}>
                <Person kind={w.kind} delay={(i % 5) * 0.27} />
              </svg>
            </div>
          );
        })}
      </div>
    </section>
  );
}

const CSS = `
.fc{--w:40px;--k:1;--h:112px;position:relative;overflow:hidden;background:#fff;border-bottom:1px solid #ffedd5}
@media(max-width:639px){.fc{--w:30px;--k:.75;--h:92px}}
.fc-walkers{position:relative;height:var(--h);container-type:inline-size}
.fc-ground{position:absolute;left:0;right:0;bottom:0;height:1px;background:linear-gradient(90deg,transparent,rgba(0,0,0,.1),transparent)}
.fc-walker{position:absolute;left:0;bottom:calc(var(--b) * 1px * var(--k));width:calc(var(--w) * var(--s));animation:fcWalk linear infinite;will-change:transform}
.fc-walker svg{display:block;width:100%;height:auto;overflow:visible}
.fc-tag{position:absolute;left:50%;bottom:100%;margin-bottom:3px;display:flex;flex-direction:column;align-items:center;transform-origin:50% 100%;pointer-events:none;animation:fcPop .4s cubic-bezier(.34,1.56,.64,1) both,fcOut .3s ease-in 2.65s forwards}
.fc-tag span{white-space:nowrap;font-family:inherit;font-weight:700;font-size:10px;line-height:1;color:#fff;padding:5px 9px;border-radius:999px;background:linear-gradient(135deg,#FB7C3C,#E2540F);box-shadow:0 3px 10px rgba(249,106,31,.35)}
.fc-tag i{width:0;height:0;border-left:4px solid transparent;border-right:4px solid transparent;border-top:5px solid #E2540F}
.fc-bob{animation:fcBob .9s ease-in-out infinite;transform-box:fill-box}
.fc-blink{animation:fcBlink 4.5s infinite;transform-box:fill-box;transform-origin:center}
.fc-paused .fc-walker,.fc-paused .fc-bob,.fc-paused .fc-blink{animation-play-state:paused}
@keyframes fcWalk{from{transform:translate3d(-60px,0,0)}to{transform:translate3d(calc(100cqw + 20px),0,0)}}
@keyframes fcBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes fcPop{from{opacity:0;transform:translateX(-50%) scale(.3) translateY(8px)}to{opacity:1;transform:translateX(-50%) scale(1) translateY(0)}}
@keyframes fcOut{to{opacity:0;transform:translateX(-50%) scale(.85) translateY(-3px)}}
@keyframes fcBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
@media(prefers-reduced-motion:reduce){.fc-walker,.fc-bob,.fc-blink{animation:none}.fc-walker{left:calc(var(--s) * 28%)}}
`;
