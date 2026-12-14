import { useEffect, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext';

/* Walking crowd of 12 hand-drawn black & white shoppers (all drawn at the bottom of this file, no outside server) with
   "what are they doing" chat popups in Floo colours.
   Footer.tsx already renders <FooterCrowd /> as the first child of <footer>. */

const EN = [
  'Spotted a great deal',
  'Adding a gift to cart',
  'Checking out with bKash',
  'Comparing prices',
  'Tracking my order',
  'Browsing new arrivals',
  'Found my headphones',
  'Cash on delivery, love it',
  'Delivering your order!', // only the Bazzo delivery boy says this one
];
const BN = [
  'দারুণ একটা ডিল পেলাম',
  'গিফট কার্টে যোগ করছি',
  'বিকাশে চেকআউট করছি',
  'দাম মিলিয়ে দেখছি',
  'অর্ডার ট্র্যাক করছি',
  'নতুন পণ্য দেখছি',
  'পছন্দের হেডফোন পেলাম',
  'ক্যাশ অন ডেলিভারি, দারুণ',
  'আপনার অর্ডার নিয়ে আসছি!',
];
const DELIVERY_ID = 11;
const TALK = 8; // number of normal messages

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

const ChatIcon = () => (
  <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
    <defs>
      <linearGradient id="fcChatG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#78B8F9" />
        <stop offset="1" stopColor="#5667FF" />
      </linearGradient>
    </defs>
    <path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H11l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" fill="url(#fcChatG)" />
    <path d="M7 8.5h10M7 12h6.5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" fill="none" />
  </svg>
);

type P = { d: number; dir: number; speed: number; x: number; id: number };

export default function FooterCrowd() {
  const { lang } = useStore();
  const tags = lang === 'bn' ? BN : EN;
  const mobile = useMedia('(max-width: 639px)');
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const count = mobile ? 16 : 34;       // total people: phone / desktop
  const maxBubbles = mobile ? 2 : 5;    // popups at the same time: phone / desktop

  const root = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLDivElement | null)[]>([]);
  const imgs = useRef<(HTMLImageElement | null)[]>([]);
  const people = useRef<P[]>([]);
  const active = useRef<Set<number>>(new Set());
  const [inView, setInView] = useState(false);
  const [bubbles, setBubbles] = useState<Record<number, number>>({});
  const bubblesRef = useRef<Record<number, number>>({});
  bubblesRef.current = bubbles;

  // sizes: [far, front] width in px, and how high the far ones stand above the floor
  const far = mobile ? 52 : 64;
  const front = mobile ? 92 : 124;
  const lift = mobile ? 22 : 30;

  // Place one person. d = depth: 0 = far (small, blurred, faded, higher), 1 = front (big, sharp, on the floor line).
  const place = (i: number, anywhere: boolean) => {
    const el = els.current[i];
    const img = imgs.current[i];
    if (!el || !img) return;
    const d = Math.random();
    const w = far + (front - far) * d;
    const p: P = {
      d,
      dir: Math.random() < 0.5 ? 1 : -1,
      speed: 108 / (20 + Math.random() * 30),
      x: 0,
      id: 0,
    };
    p.x = anywhere ? -5 + Math.random() * 110 : p.dir > 0 ? -9 : 106;
    people.current[i] = p;
    el.style.cssText = `width:${w.toFixed(1)}px;height:${(w * 0.964).toFixed(1)}px;bottom:${((1 - d) * lift).toFixed(1)}px;z-index:${Math.round(d * 100)}`;
    const av = randomAvatarSrc();
    p.id = av.id;
    img.src = av.src;
    img.style.filter = `blur(${((1 - d) * 2.4).toFixed(2)}px)`;
    img.style.opacity = (0.5 + 0.5 * d).toFixed(2);
    img.style.transform = `scaleX(${p.dir})`;
    img.parentElement!.className = d > 0.7 ? 'fc-hop' : 'fc-still';
    el.style.transform = `translate3d(calc(-50% + ${p.x.toFixed(2)}vw),0,0)`;
  };

  // Only run while the footer is on screen.
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setInView(true); return; }
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Walk loop (same idea as the Floo hero: every person has its own speed and direction).
  useEffect(() => {
    for (let i = 0; i < count; i++) place(i, true);
    if (!inView || reduced) return;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      for (let i = 0; i < count; i++) {
        const p = people.current[i];
        const el = els.current[i];
        if (!p || !el) continue;
        p.x += p.dir * p.speed * dt;
        if (p.x > 108 || p.x < -10) place(i, false);
        else el.style.transform = `translate3d(calc(-50% + ${p.x.toFixed(2)}vw),0,0)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduced, count, mobile]);

  // Random chat popup: a random front person says a random message now and then.
  useEffect(() => {
    setBubbles({});
    active.current.clear();
    if (!inView || reduced) return;
    let alive = true;
    const timers = new Set<number>();
    const later = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => { timers.delete(id); fn(); }, ms);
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
        const edge = mobile ? 74 : 100;   // keep the popup fully inside the screen
        const gap = mobile ? 138 : 230;    // keep popups from overlapping
        const vw = window.innerWidth / 100;
        const drift = (i: number) => { const q = people.current[i]; return q ? q.dir * q.speed * 3.8 * vw : 0; }; // how far they walk while the popup shows
        const taken = [...active.current].map((i) => { const c = centerOf(els.current[i]); return c === null ? null : [c, c + drift(i)]; }).filter((c): c is number[] => c !== null);
        const ok: number[] = [];
        for (let i = 0; i < count; i++) {
          if (active.current.has(i) || (people.current[i]?.d ?? 0) < 0.4) continue; // only people in front talk
          const c = centerOf(els.current[i]);
          if (c === null || c < box.left + edge || c > box.right - edge) continue;
          const pp = people.current[i];
          const end = c + (pp ? pp.dir * pp.speed * 3.6 * (window.innerWidth / 100) : 0); // where they will be when the popup ends
          if (end < box.left + edge || end > box.right - edge) continue;
          if (taken.some(([t, tEnd]) => Math.abs(t - c) < gap || Math.abs(tEnd - end) < gap * (mobile ? 0.6 : 0.8))) continue;
          ok.push(i);
        }
        if (ok.length) {
          const id = ok[Math.floor(Math.random() * ok.length)];
          const used = new Set(Object.values(bubblesRef.current));
          let msg = people.current[id]?.id === DELIVERY_ID ? TALK : Math.floor(Math.random() * TALK);
          for (let n = 0; n < 6 && msg !== TALK && used.has(msg); n++) msg = Math.floor(Math.random() * TALK); // no two popups with the same text
          active.current.add(id);
          setBubbles((b) => ({ ...b, [id]: msg }));
          later(() => {
            active.current.delete(id);
            setBubbles((b) => { const n = { ...b }; delete n[id]; return n; });
          }, 3600 + Math.random() * 800);
        }
      }
      later(pop, (mobile ? 700 : 450) + Math.random() * 900);
    };
    later(pop, 600);
    return () => { alive = false; timers.forEach((id) => window.clearTimeout(id)); };
  }, [inView, reduced, mobile, count, maxBubbles]);

  return (
    <section className="fc" aria-hidden="true">
      <style>{CSS}</style>
      <div ref={root} className="fc-walkers">
        {Array.from({ length: count }, (_, i) => {
          const msg = bubbles[i];
          return (
            <div key={i} ref={(el) => { els.current[i] = el; }} className={msg !== undefined ? 'fc-p fc-talk' : 'fc-p'}>
              {msg !== undefined && (
                <div className="fc-tag">
                  <span className="fc-ic"><ChatIcon /></span>
                  <span className="fc-tx">{tags[msg]}</span>
                </div>
              )}
              <div className="fc-still" style={{ animationDelay: `${(i % 7) * 0.13}s` }}>
                <img ref={(el) => { imgs.current[i] = el; }} alt="" draggable={false} decoding="async" />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

const CSS = `
.fc{position:relative;z-index:0;overflow:hidden;background:transparent;border-bottom:0.8px solid #fdba74}
.fc-walkers{position:relative;height:172px}
@media(max-width:639px){.fc-walkers{height:128px}}
.fc-p{position:absolute;left:0;will-change:transform}
.fc-talk{z-index:300!important}
.fc-p img{display:block;width:100%;height:100%;user-select:none}
.fc-p>.fc-hop,.fc-p>.fc-still{width:100%;height:100%}
.fc-hop{animation:fcHop .62s ease-out infinite}
@keyframes fcHop{0%,100%{transform:translateY(0)}40%{transform:translateY(-6px)}}
.fc-tag{position:absolute;left:50%;bottom:100%;margin-bottom:7px;z-index:5;display:flex;align-items:center;gap:6px;white-space:nowrap;padding:4px 10px 4px 5px;border-radius:10px;font:600 10.5px/1.2 Poppins,system-ui,sans-serif;color:#ededef;border:1.5px solid transparent;background:linear-gradient(#121215,#121215) padding-box,linear-gradient(135deg,#78B8F9,#5667FF,#4D2FF9) border-box;box-shadow:0 8px 20px -8px rgba(86,103,255,.7);transform-origin:50% 100%;pointer-events:none;animation:fcPop .45s cubic-bezier(.34,1.56,.64,1) both,fcOut .35s ease-in 3.4s forwards}
.fc-tag::after{content:'';position:absolute;left:50%;bottom:-5px;width:8px;height:8px;margin-left:-4px;background:#121215;border-right:1.5px solid #5667FF;border-bottom:1.5px solid #5667FF;transform:rotate(45deg)}
.fc-ic{display:grid;place-items:center;width:18px;height:18px;border-radius:6px;background:rgba(86,103,255,.18);flex-shrink:0}
@keyframes fcPop{from{opacity:0;transform:translateX(-50%) scale(.3) translateY(10px)}to{opacity:1;transform:translateX(-50%) scale(1) translateY(0)}}
@keyframes fcOut{to{opacity:0;transform:translateX(-50%) scale(.88) translateY(-4px)}}
@media(max-width:639px){.fc-tag{font-size:10px;padding:3px 8px 3px 4px}}
@media(prefers-reduced-motion:reduce){.fc-hop{animation:none}}
`;

/* ---------- the people (drawings, waist up) ---------- */
/* Hand-drawn shoppers, waist up (viewBox 100 x 100). Everything is drawn here, no outside server. */

type Pose = 'phone' | 'ear' | 'wave' | 'shrug' | 'crossed' | 'chin' | 'thumb' | 'coffee' | 'point' | 'down' | 'box';
type Top = 'tee' | 'hoodie' | 'jacket' | 'sweater' | 'coat' | 'stripe' | 'vest' | 'uniform';
type Hair = 'short' | 'long' | 'ponytail' | 'bob' | 'curly' | 'bun' | 'bald' | 'fade' | 'braids';

type Spec = {
  hair: Hair;
  top: Top;
  pose: Pose;
  cap?: boolean;
  beanie?: boolean;
  helmet?: boolean;
  shades?: boolean;
  glasses?: boolean;
  beard?: boolean;
  headphones?: 'on' | 'neck';
  scarf?: boolean;
  bag?: 'tote' | 'backpack' | 'cross' | 'cube';
  old?: boolean;
  c?: string;    // clothes colour
  skin?: string; // skin tone
};

let SK = '#f6d2b5'; // skin tone of the person being drawn

const INK = '#111';
const st = (w = 2.3) => `stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const dark = (t: Top) => t === 'jacket' || t === 'coat' || t === 'vest' || t === 'uniform';

// an arm drawn as an outlined tube (ink edge, thin white keyline, fill)
const tube = (d: string, fill: string, w = 8.4) =>
  `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 3}" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w + 0.9}" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const fist = (x: number, y: number, r = 4.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${SK}" ${st(2)}/>`;
const openHand = (x: number, y: number, rot: number) =>
  `<g transform="rotate(${rot} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="4.8" ry="5.4" fill="${SK}" ${st(2)}/>` +
  [-3.4, -1.1, 1.2, 3.5].map((dx, i) => `<path d="M${x + dx},${y - 4} L${x + dx * 1.15},${y - 9.5 + (i === 0 || i === 3 ? 1.6 : 0)}" ${st(2.2)} fill="none"/>`).join('') +
  `<path d="M${x - 4.6},${y + 1} L${x - 8},${y - 2.5}" ${st(2.2)} fill="none"/></g>`;

function avatar(s: Spec): string {
  const o: string[] = [];
  SK = s.skin ?? '#f6d2b5';
  const CL = s.c ?? '#fff';
  const torsoFill = s.top === 'stripe' ? 'url(#str)' : CL;
  const sleeve = CL;
  const defs = `<defs><pattern id="str" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${CL}"/><rect y="3" width="8" height="2.6" fill="${INK}"/></pattern></defs>`;

  // ---- behind the body ----
  if (s.hair === 'long' || s.hair === 'braids') o.push(`<path d="M37.5,18 C35,1 65,1 62.5,18 L67,56 L33,56Z" fill="${INK}" ${st()}/>`);
  if (s.hair === 'ponytail') o.push(`<path d="M60,11 C76,10 80,34 68,52 C71,36 65,26 58,22Z" fill="${INK}" ${st(2)}/>`);
  if (s.hair === 'bun') o.push(`<circle cx="50" cy="1.5" r="6" fill="${INK}"/>`);
  if (s.bag === 'backpack') o.push(`<rect x="22" y="42" width="56" height="60" rx="12" fill="#fff" ${st()}/>`);
  if (s.bag === 'cube') o.push(`<rect x="15" y="30" width="70" height="70" rx="8" fill="#fff" ${st()}/><path d="M15,46 H85" ${st(2)}/>`);

  // ---- torso ----
  o.push(`<path d="M30,101 L32,50 C32,42 38,39 44,38 L56,38 C62,39 68,42 68,50 L70,101Z" fill="${torsoFill}" ${st()}/>`);
  if (s.top === 'tee') o.push(`<path d="M43.5,38 C46,45 54,45 56.5,38" fill="${SK}" ${st(2)}/>`);
  if (s.top === 'hoodie') {
    o.push(`<path d="M37,44 C36,28 64,28 63,44 C60,40 56,39 50,39 C44,39 40,40 37,44Z" fill="${CL}" ${st(2.2)}/>`);
    o.push(`<path d="M44,46 L43,62 M56,46 L57,62" ${st(2)} fill="none"/><path d="M38,84 H62 L65,101 H35Z" fill="none" ${st(2)}/>`);
  }
  if (s.top === 'jacket') o.push(`<path d="M44,38 L50,64 L56,38 L56,38Z" fill="#fff" ${st(2)}/><path d="M50,64 L50,101" stroke="#fff" stroke-width="1.6"/><path d="M44,38 L38,54 L50,64 M56,38 L62,54 L50,64" fill="none" stroke="#fff" stroke-width="1.6"/>`);
  if (s.top === 'coat') o.push(`<path d="M42,38 L50,70 L58,38" fill="#fff" ${st(2)}/><path d="M42,38 L33,58 L50,70 M58,38 L67,58 L50,70" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M50,70 L50,101" stroke="#fff" stroke-width="1.6"/><circle cx="46" cy="82" r="1.5" fill="#fff"/><circle cx="46" cy="92" r="1.5" fill="#fff"/>`);
  if (s.top === 'sweater') o.push(`<path d="M43,38 C46,46 54,46 57,38" fill="#fff" ${st(2.2)}/><path d="M36,96 H64 M36,92 H64" ${st(1.6)} fill="none"/><path d="M42,60 L42,88 M50,60 L50,88 M58,60 L58,88" stroke="${INK}" stroke-width="1.2" stroke-dasharray="2.5 3" fill="none"/>`);
  if (s.top === 'stripe') o.push(`<path d="M43.5,38 C46,44 54,44 56.5,38" fill="#fff" ${st(2)}/>`);
  if (s.top === 'vest') o.push(`<path d="M32,60 H68 M31,72 H69 M31,84 H69 M30,96 H70" stroke="#fff" stroke-width="1.4"/><path d="M44,38 L50,52 L56,38" fill="#fff" ${st(2)}/>`);
  if (s.top === 'uniform') o.push(`<path d="M43.5,38 C46,45 54,45 56.5,38" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M33,52 L35,70 M67,52 L65,70" stroke="#fff" stroke-width="1.8"/>`);
  if (s.bag === 'backpack') o.push(`<path d="M40,40 L38,92 M60,40 L62,92" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M40,40 L38,92 M60,40 L62,92" stroke="#fff" stroke-width="1.2" stroke-dasharray="2 4"/>`);
  if (s.bag === 'cube') o.push(`<path d="M40,40 L38,92 M60,40 L62,92" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`);
  if (s.bag === 'cross') o.push(`<path d="M38,40 L66,100" stroke="${INK}" stroke-width="3.4"/><path d="M38,40 L66,100" stroke="#fff" stroke-width="1" stroke-dasharray="2 3"/>`);
  if (s.bag === 'tote') o.push(`<path d="M37,40 L33,70" stroke="${INK}" stroke-width="3.4" fill="none"/>`);

  // ---- arms by pose ----
  const L = (d: string) => tube(d, sleeve);
  const hand = (x: number, y: number) => fist(x, y);
  const pose = s.pose;
  if (pose === 'down') o.push(L('M34,46 L27,72 L28,92'), hand(28, 95), L('M66,46 L73,72 L72,92'), hand(72, 95));
  if (pose === 'phone') {
    o.push(L('M34,46 L27,72 L28,92'), hand(28, 95), L('M66,46 L74,68 L60,60'));
    o.push(`<g transform="rotate(10 58 54)"><rect x="52" y="42" width="12" height="20" rx="2.6" fill="${INK}"/><rect x="53.8" y="44" width="8.4" height="14" rx="1.6" fill="#fff"/><path d="M55,48 H61 M55,51 H59" stroke="${INK}" stroke-width="1.2"/></g>`, fist(60.5, 61, 4));
  }
  if (pose === 'ear') {
    o.push(L('M34,46 L27,72 L28,92'), hand(28, 95), L('M66,46 L78,62 L66,30'));
    o.push(`<g transform="rotate(14 66 22)"><rect x="63" y="12" width="6" height="16" rx="2" fill="${INK}"/><rect x="64.2" y="14" width="3.6" height="10" rx="1" fill="#fff"/></g>`, fist(66.5, 31, 4));
  }
  if (pose === 'wave') o.push(L('M34,46 L27,72 L28,92'), hand(28, 95), L('M66,46 L80,54 L82,32'), openHand(82, 26, 8));
  if (pose === 'shrug') o.push(L('M34,46 L22,64 L10,58'), openHand(8, 53, -95), L('M66,46 L78,64 L90,58'), openHand(92, 53, 95));
  if (pose === 'crossed') o.push(L('M34,46 L28,70 L62,64'), L('M66,46 L72,72 L38,70'), hand(62, 63), hand(38, 71));
  if (pose === 'chin') o.push(L('M34,46 L27,72 L28,92'), hand(28, 95), L('M66,46 L74,62 L54,38'), fist(55, 35, 4.2));
  if (pose === 'thumb') {
    o.push(L('M34,46 L27,72 L28,92'), hand(28, 95), L('M66,46 L78,62 L74,46'), fist(74, 43, 4.8));
    o.push(`<path d="M72,39 L72,30" ${st(3.6)} fill="none"/><path d="M72,39 L72,30" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>`);
  }
  if (pose === 'coffee') {
    o.push(L('M34,46 L27,72 L28,92'), hand(28, 95), L('M66,46 L74,68 L62,62'));
    o.push(`<path d="M55,48 L67,48 L65.5,64 L56.5,64Z" fill="#fff" ${st(2)}/><path d="M54.5,52 H67.5" stroke="${INK}" stroke-width="3"/><path d="M60,38 C58,42 62,43 60,47" fill="none" ${st(1.5)} opacity=".6"/>`, fist(62.5, 64, 3.8));
  }
  if (pose === 'point') o.push(L('M66,46 L73,72 L72,92'), hand(72, 95), L('M34,46 L22,56 L8,48'), fist(7, 47, 4), `<path d="M3,45.5 L-4,43" ${st(3.2)} fill="none"/><path d="M3,45.5 L-4,43" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/>`);
  if (pose === 'box') {
    o.push(L('M34,46 L24,70 L40,76'), L('M66,46 L76,70 L60,76'));
    o.push(`<rect x="30" y="62" width="40" height="30" rx="3" fill="#fff" ${st()}/><path d="M30,70 H70" ${st(2)}/><text x="50" y="84" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="8.6" letter-spacing=".3" fill="${INK}">BAZZO</text>`, fist(29, 90, 4.2), fist(71, 90, 4.2));
  }

  // ---- neck + head ----
  o.push(`<rect x="45" y="27" width="10" height="13" rx="3" fill="${SK}" ${st(2)}/>`);
  if (s.scarf) o.push(`<path d="M37,39 C42,47 58,47 63,39 L61,34 C56,40 44,40 39,34Z" fill="#fff" ${st(2)}/><path d="M55,44 L58,62" ${st(5)} fill="none"/><path d="M55,44 L58,62" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`);
  o.push(`<ellipse cx="50" cy="19" rx="11.5" ry="13.5" fill="${SK}" ${st()}/>`);
  o.push(`<path d="M38.7,19 C37,17 37,23 39,23 M61.3,19 C63,17 63,23 61,23" fill="none" ${st(1.7)}/>`);

  // ---- hair ----
  if (s.hair === 'short') o.push(`<path d="M38.5,18 C36,1 64,1 61.5,18 C59,11 44,9 38.5,18Z" fill="${INK}" ${st(1.6)}/>`);
  if (s.hair === 'fade') o.push(`<path d="M39,15 C38,3 62,3 61,15 C57,9 43,9 39,15Z" fill="${INK}" ${st(1.6)}/>`);
  if (s.hair === 'long' || s.hair === 'braids') o.push(`<path d="M38.5,20 C35,0 65,0 61.5,20 C58,9 43,8 38.5,20Z" fill="${INK}" ${st(1.6)}/>`);
  if (s.hair === 'braids') o.push(`<path d="M37,26 L33,54 M41,28 L38,58 M63,26 L67,54 M59,28 L62,58" stroke="${INK}" stroke-width="3" stroke-dasharray="3 1.6" fill="none"/>`);
  if (s.hair === 'ponytail') o.push(`<path d="M38.5,19 C36,1 64,1 61.5,19 C58,9 43,8 38.5,19Z" fill="${INK}" ${st(1.6)}/>`);
  if (s.hair === 'bob') o.push(`<path d="M38,28 C32,0 68,0 62,28 L62,19 C58,9 43,9 38,19Z" fill="${INK}" ${st(1.6)}/>`);
  if (s.hair === 'curly') o.push([[40, 7], [46, 3.5], [54, 3.5], [60, 7], [36.5, 14], [63.5, 14], [37.5, 22], [62.5, 22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.6" fill="${INK}"/>`).join(''));
  if (s.hair === 'bun') o.push(`<path d="M38.5,18 C37,2 63,2 61.5,18 C58,10 43,10 38.5,18Z" fill="${INK}" ${st(1.6)}/>`);
  if (s.old) o.push(`<path d="M38.5,20 C38,14 39,12 41,11 M61.5,20 C62,14 61,12 59,11" stroke="${INK}" stroke-width="2.6" fill="none"/>`);

  // ---- face ----
  if (!s.shades) o.push(`<ellipse cx="45" cy="19" rx="1.4" ry="1.9" fill="${INK}"/><ellipse cx="55" cy="19" rx="1.4" ry="1.9" fill="${INK}"/>`);
  o.push(`<path d="M41.5,14.6 L47.5,14 M52.5,14 L58.5,14.6" ${st(1.4)} fill="none"/>`);
  o.push(`<path d="M50,20.5 L48.6,25 L51.4,25" fill="none" ${st(1.4)}/>`);
  o.push(`<path d="M45.5,28.5 Q50,32 54.5,28.5" fill="none" ${st(1.6)}/>`);
  if (s.beard) o.push(`<path d="M39,21 C39,36 61,36 61,21 C58,29 42,29 39,21Z" fill="${INK}"/><path d="M45,29.2 Q50,27 55,29.2" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>`);
  if (s.shades) o.push(`<rect x="39" y="15.5" width="10.6" height="6.8" rx="3" fill="${INK}"/><rect x="50.4" y="15.5" width="10.6" height="6.8" rx="3" fill="${INK}"/><path d="M49.4,17.5 H50.6" stroke="${INK}" stroke-width="1.6"/><path d="M41,17.4 L44.5,17.4" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>`);
  if (s.glasses) o.push(`<circle cx="45" cy="19" r="4.8" fill="none" ${st(1.5)}/><circle cx="55" cy="19" r="4.8" fill="none" ${st(1.5)}/><path d="M49.8,19 H50.2" ${st(1.5)}/>`);

  // ---- headwear ----
  if (s.cap) o.push(`<path d="M38,14.5 C37,-1 63,-1 62,14.5Z" fill="${INK}" ${st(1.6)}/><path d="M35,15 C42,18 58,18 65,15 C60,12 40,12 35,15Z" fill="${INK}" ${st(1.6)}/><circle cx="50" cy="1.2" r="1.6" fill="#fff"/>`);
  if (s.beanie) o.push(`<path d="M37.5,14 C36,-2 64,-2 62.5,14Z" fill="${INK}" ${st(1.6)}/><rect x="36.8" y="11" width="26.4" height="5" rx="2.5" fill="#fff" ${st(1.8)}/><circle cx="50" cy="-1" r="2.6" fill="#fff" ${st(1.6)}/>`);
  if (s.helmet) o.push(`<path d="M37,17 C35,-3 65,-3 63,17 L63,15 L37,15Z" fill="#fff" ${st(2.2)}/><path d="M37,15 H63" ${st(2.2)}/><path d="M50,-1 V15" stroke="${INK}" stroke-width="3"/><path d="M42,16 C44,22 44,22 42,24" fill="none" ${st(1.6)}/>`);
  if (s.headphones === 'on') o.push(`<path d="M38.5,19 C36,-2 64,-2 61.5,19" fill="none" ${st(3.4)}/><path d="M38.5,19 C36,-2 64,-2 61.5,19" fill="none" stroke="#fff" stroke-width="1.2"/><rect x="34.2" y="15.5" width="5.6" height="11" rx="2.8" fill="#fff" ${st(1.8)}/><rect x="60.2" y="15.5" width="5.6" height="11" rx="2.8" fill="#fff" ${st(1.8)}/>`);
  if (s.headphones === 'neck') o.push(`<path d="M38,32 C38,48 62,48 62,32" fill="none" ${st(3.4)}/><path d="M38,32 C38,48 62,48 62,32" fill="none" stroke="#fff" stroke-width="1.2"/><rect x="34.6" y="30" width="5.4" height="10" rx="2.7" fill="#fff" ${st(1.8)}/><rect x="60" y="30" width="5.4" height="10" rx="2.7" fill="#fff" ${st(1.8)}/>`);

  // tote bag sits on top at the hip
  if (s.bag === 'tote') o.push(`<path d="M16,82 L34,82 L36,101 L14,101Z" fill="#fff" ${st()}/><path d="M22,82 C22,72 30,72 30,82" fill="none" ${st(2)}/><path d="M20,90 H30" ${st(1.6)}/>`);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 112 108">${defs}${o.join('')}</svg>`;
}

// 12 designed people (European / US street style, waist up). The last one is the Bazzo delivery boy.
const CAST: Spec[] = [
  { hair: 'short', top: 'hoodie', pose: 'phone', cap: true, c: '#f97316', skin: '#f1c9a5' },
  { hair: 'long', top: 'jacket', pose: 'wave', shades: true, bag: 'tote', c: '#1f2a44', skin: '#e8b48a' },
  { hair: 'short', top: 'sweater', pose: 'crossed', beanie: true, beard: true, bag: 'backpack', c: '#2f7d6d', skin: '#f6d2b5' },
  { hair: 'ponytail', top: 'hoodie', pose: 'thumb', headphones: 'on', c: '#7c5cff', skin: '#c68642' },
  { hair: 'fade', top: 'coat', pose: 'coffee', shades: true, c: '#5b3a29', skin: '#8d5524' },
  { hair: 'bob', top: 'stripe', pose: 'chin', shades: true, bag: 'cross', c: '#f6f0e6', skin: '#f6d2b5' },
  { hair: 'curly', top: 'coat', pose: 'ear', scarf: true, c: '#9f1d1d', skin: '#e8b48a' },
  { hair: 'bald', top: 'sweater', pose: 'point', glasses: true, beard: true, old: true, c: '#d6a84a', skin: '#f1c9a5' },
  { hair: 'fade', top: 'jacket', pose: 'phone', headphones: 'neck', c: '#2d3748', skin: '#c68642' },
  { hair: 'braids', top: 'vest', pose: 'shrug', shades: true, c: '#2f4858', skin: '#8d5524' },
  { hair: 'bun', top: 'stripe', pose: 'shrug', beard: true, c: '#bfe3f2', skin: '#f6d2b5' },
  { hair: 'short', top: 'uniform', pose: 'box', helmet: true, bag: 'cube', c: '#ea580c', skin: '#e8b48a' },
];

const randomAvatarSrc = (): { src: string; id: number } => {
  const id = Math.floor(Math.random() * CAST.length);
  return { src: 'data:image/svg+xml;utf8,' + encodeURIComponent(avatar(CAST[id])), id };
};

