import { useEffect, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext';

/* Walking crowd of 12 hand-drawn shoppers (all drawn below, no outside server) with
   "what are they doing" chat popups in Floo colours.
   Footer.tsx already renders <FooterCrowd /> as the first child of <footer>. */

const EN = [
  'Just spotted a great deal on sneakers',
  'Adding a gift to the cart for someone special',
  'Checking out fast with bKash',
  'Comparing prices before buying',
  'Tracking an order that is on its way',
  'Browsing new arrivals from all over Bangladesh',
  'Found the perfect pair of headphones',
  'Cash on delivery — order now, pay at the door',
];
const BN = [
  'স্নিকারসে দারুণ একটা ডিল পেয়ে গেলাম',
  'প্রিয়জনের জন্য একটা গিফট কার্টে যোগ করছি',
  'বিকাশে খুব সহজেই চেকআউট করছি',
  'কেনার আগে দাম মিলিয়ে দেখছি',
  'অর্ডারটা কোথায় আছে ট্র্যাক করছি',
  'সারা বাংলাদেশের নতুন পণ্য ঘুরে দেখছি',
  'পছন্দের হেডফোনটা খুঁজে পেয়েছি',
  'ক্যাশ অন ডেলিভারি — অর্ডার করুন, দরজায় পেমেন্ট',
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

const ChatIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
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

type P = { d: number; dir: number; speed: number; x: number };

export default function FooterCrowd() {
  const { lang } = useStore();
  const tags = lang === 'bn' ? BN : EN;
  const mobile = useMedia('(max-width: 639px)');
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const count = mobile ? 16 : 34;       // total people: phone / desktop
  const maxBubbles = mobile ? 1 : 2;

  const root = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLDivElement | null)[]>([]);
  const imgs = useRef<(HTMLImageElement | null)[]>([]);
  const people = useRef<P[]>([]);
  const active = useRef<Set<number>>(new Set());
  const [inView, setInView] = useState(false);
  const [bubbles, setBubbles] = useState<Record<number, number>>({});

  // sizes: [far, front] width in px, and how high the far ones stand above the floor
  const far = mobile ? 42 : 56;
  const front = mobile ? 76 : 104;
  const lift = mobile ? 30 : 46;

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
    };
    p.x = anywhere ? -5 + Math.random() * 110 : p.dir > 0 ? -9 : 106;
    people.current[i] = p;
    el.style.cssText = `width:${w.toFixed(1)}px;height:${(w * 1.5).toFixed(1)}px;bottom:${((1 - d) * lift).toFixed(1)}px;z-index:${Math.round(d * 100)}`;
    img.src = randomAvatarSrc().src;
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
        const edge = mobile ? 118 : 170;   // keep the popup fully inside the screen
        const gap = mobile ? 240 : 280;    // keep popups from overlapping
        const taken = [...active.current].map((i) => centerOf(els.current[i])).filter((c): c is number => c !== null);
        const ok: number[] = [];
        for (let i = 0; i < count; i++) {
          if (active.current.has(i) || (people.current[i]?.d ?? 0) < 0.55) continue; // only people in front talk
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
            setBubbles((b) => { const n = { ...b }; delete n[id]; return n; });
          }, 3600 + Math.random() * 800);
        }
      }
      later(pop, (mobile ? 2200 : 1500) + Math.random() * 1800);
    };
    later(pop, 600);
    return () => { alive = false; timers.forEach((id) => window.clearTimeout(id)); };
  }, [inView, reduced, mobile, count, maxBubbles]);

  return (
    <section className="fc" aria-hidden="true">
      <style>{CSS}</style>
      <div className="fc-orb" />
      <div ref={root} className="fc-walkers">
        {Array.from({ length: count }, (_, i) => {
          const msg = bubbles[i];
          return (
            <div key={i} ref={(el) => { els.current[i] = el; }} className="fc-p">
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
.fc{position:relative;overflow:hidden;background:#000;border-bottom:1px solid #2a2f6b}
.fc-orb{position:absolute;left:50%;top:-220px;width:760px;height:420px;margin-left:-380px;border-radius:50%;background:conic-gradient(from 0deg,#78b8f9,#5667ff,#4d2ff9,#78b8f9);opacity:.28;filter:blur(110px);pointer-events:none}
.fc-walkers{position:relative;height:210px}
@media(max-width:639px){.fc-walkers{height:170px}}
.fc-p{position:absolute;left:0;will-change:transform}
.fc-p img{display:block;width:100%;height:100%;user-select:none;filter:drop-shadow(0 0 0 transparent)}
.fc-p>.fc-hop,.fc-p>.fc-still{width:100%;height:100%}
.fc-hop{animation:fcHop .62s ease-out infinite}
@keyframes fcHop{0%,100%{transform:translateY(0)}40%{transform:translateY(-7px)}}
.fc-tag{position:absolute;left:50%;bottom:100%;margin-bottom:9px;z-index:5;display:flex;align-items:center;gap:8px;white-space:nowrap;max-width:300px;padding:7px 12px 7px 8px;border-radius:12px;font:600 11.5px/1.2 Poppins,system-ui,sans-serif;color:#ededef;border:1.5px solid transparent;background:linear-gradient(#121215,#121215) padding-box,linear-gradient(135deg,#78B8F9,#5667FF,#4D2FF9) border-box;box-shadow:0 10px 28px -8px rgba(86,103,255,.6);transform-origin:50% 100%;pointer-events:none;animation:fcPop .45s cubic-bezier(.34,1.56,.64,1) both,fcOut .35s ease-in 3.4s forwards}
.fc-tag::after{content:'';position:absolute;left:50%;bottom:-6px;width:9px;height:9px;margin-left:-5px;background:#121215;border-right:1.5px solid #5667FF;border-bottom:1.5px solid #5667FF;transform:rotate(45deg)}
.fc-ic{display:grid;place-items:center;width:22px;height:22px;border-radius:7px;background:rgba(86,103,255,.16);flex-shrink:0}
@keyframes fcPop{from{opacity:0;transform:translateX(-50%) scale(.3) translateY(10px)}to{opacity:1;transform:translateX(-50%) scale(1) translateY(0)}}
@keyframes fcOut{to{opacity:0;transform:translateX(-50%) scale(.88) translateY(-4px)}}
@media(max-width:639px){.fc-tag{white-space:normal;width:max-content;max-width:206px;font-size:11px}}
@media(prefers-reduced-motion:reduce){.fc-hop{animation:none}}
`;

/* Hand-built shoppers (flat illustration, 100 x 150). No outside server: everything is drawn here. */

type Spec = {
  skin: string;
  hair: 'short' | 'long' | 'ponytail' | 'bob' | 'curly' | 'bun' | 'braids' | 'bald' | 'fade';
  hairColor: string;
  top: 'tee' | 'hoodie' | 'jacket' | 'shirt' | 'dress' | 'coat' | 'cardigan';
  topColor: string | string[];
  under?: string;                  // shirt under a jacket / hoodie
  bottom: 'jeans' | 'shorts' | 'chinos' | 'leggings';
  bottomColor: string | string[];
  shoes: string;
  cap?: string;                    // cap colour
  beanie?: string;
  shades?: boolean;                // sunglasses
  glasses?: boolean;
  beard?: boolean;
  headphones?: boolean;
  scarf?: string;
  phone?: 'chest' | 'ear';
  bag?: 'backpack' | 'tote' | 'cross' | 'shopping' | 'paper';
  bagColor?: string;
  kid?: boolean;
};

const pick = <T,>(c: T | T[]): T => (Array.isArray(c) ? c[Math.floor(Math.random() * c.length)] : c);

const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt * (amt < 0 ? v : 255 - v))));
  const r = f((n >> 16) & 255), g = f((n >> 8) & 255), b = f(n & 255);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
};

function avatar(s: Spec): string {
  const top = pick(s.topColor);
  const bot = pick(s.bottomColor);
  const skinD = shade(s.skin, -0.14);
  const topD = shade(top, -0.18);
  const longSleeve = s.top !== 'tee' && s.top !== 'dress';
  const sleeve = top;
  const dress = s.top === 'dress';
  const o: string[] = [];

  // ---- back layers (long hair behind the body) ----
  if (s.hair === 'long' || s.hair === 'braids') o.push(`<path d="M37,17 C35,2 65,2 63,17 L67,52 L33,52Z" fill="${s.hairColor}"/>`);
  if (s.hair === 'ponytail') o.push(`<path d="M60,12 C74,12 76,30 68,46 C70,32 64,24 58,20Z" fill="${s.hairColor}"/>`);
  if (s.bag === 'backpack') o.push(`<rect x="27" y="38" width="46" height="40" rx="9" fill="${s.bagColor || '#334155'}"/>`);

  // ---- legs ----
  if (dress) {
    o.push(`<rect x="36" y="112" width="12" height="30" fill="${s.skin}"/><rect x="52" y="112" width="12" height="30" fill="${s.skin}"/>`);
  } else if (s.bottom === 'shorts') {
    o.push(`<rect x="35" y="90" width="14" height="22" rx="2" fill="${bot}"/><rect x="51" y="90" width="14" height="22" rx="2" fill="${bot}"/>`);
    o.push(`<rect x="36" y="110" width="12" height="32" fill="${s.skin}"/><rect x="52" y="110" width="12" height="32" fill="${s.skin}"/>`);
  } else {
    const w = s.bottom === 'leggings' ? 12 : 14;
    o.push(`<path d="M34,90 L50,90 L49,142 L${50 - w + 1},142Z" fill="${bot}"/><path d="M50,90 L66,90 L${50 + w - 1},142 L51,142Z" fill="${bot}"/>`);
    o.push(`<path d="M50,92 L50,142" stroke="${shade(bot, -0.25)}" stroke-width="1"/>`);
  }
  // shoes
  o.push(`<rect x="33" y="141" width="17" height="8" rx="3.5" fill="${s.shoes}"/><rect x="50" y="141" width="17" height="8" rx="3.5" fill="${s.shoes}"/>`);
  o.push(`<rect x="33" y="146" width="17" height="3" rx="1.5" fill="#f1f5f9"/><rect x="50" y="146" width="17" height="3" rx="1.5" fill="#f1f5f9"/>`);

  // ---- left arm (viewer's left), hangs down ----
  const armL = (c: string, cuffSkin: boolean) =>
    `<path d="M34,41 L28,66 L30,86" fill="none" stroke="${c}" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>` +
    (cuffSkin ? `<path d="M28.6,62 L30,85" fill="none" stroke="${s.skin}" stroke-width="6.5" stroke-linecap="round"/>` : '') +
    `<circle cx="30" cy="89" r="4.4" fill="${s.skin}"/>`;
  o.push(armL(sleeve, !longSleeve));

  // ---- torso ----
  if (dress) {
    o.push(`<path d="M32,40 C32,36 37,35 42,34 L58,34 C63,35 68,36 68,40 L66,62 L74,114 L26,114 L34,62Z" fill="${top}"/>`);
    o.push(`<path d="M34,62 L66,62" stroke="${topD}" stroke-width="2"/>`);
  } else {
    o.push(`<path d="M32,40 C32,36 37,35 42,34 L58,34 C63,35 68,36 68,40 L66,94 L34,94Z" fill="${top}"/>`);
    if (s.under && (s.top === 'jacket' || s.top === 'hoodie' || s.top === 'coat' || s.top === 'cardigan'))
      o.push(`<path d="M44,34 L56,34 L58,94 L42,94Z" fill="${s.under}"/>`);
    if (s.top === 'jacket' || s.top === 'coat' || s.top === 'cardigan') o.push(`<path d="M50,38 L50,94" stroke="${topD}" stroke-width="1.4"/>`);
    if (s.top === 'hoodie') o.push(`<path d="M40,36 C42,46 58,46 60,36" fill="none" stroke="${topD}" stroke-width="2.4" stroke-linecap="round"/><path d="M46,44 L46,60 M54,44 L54,60" stroke="${shade(top, 0.5)}" stroke-width="1.2"/><rect x="40" y="76" width="20" height="9" rx="3" fill="${topD}" opacity=".45"/>`);
    if (s.top === 'shirt') o.push(`<path d="M50,38 L50,94" stroke="${topD}" stroke-width="1"/><path d="M42,34 L50,44 L58,34" fill="#fff" opacity=".9"/>`);
    if (s.top === 'coat') o.push(`<path d="M36,94 L64,94 L66,112 L34,112Z" fill="${top}"/><path d="M50,38 L50,112" stroke="${topD}" stroke-width="1.4"/>`);
  }
  if (s.bag === 'tote' || s.bag === 'cross') {
    const c = s.bagColor || '#b45309';
    o.push(`<path d="M${s.bag === 'cross' ? '38,36 L64,92' : '37,36 L33,68'}" stroke="${shade(c, -0.2)}" stroke-width="3" fill="none"/>`);
  }
  if (s.bag === 'backpack') o.push(`<path d="M40,36 L38,72 M60,36 L62,72" stroke="${shade(s.bagColor || '#334155', -0.3)}" stroke-width="4" stroke-linecap="round"/>`);
  if (s.scarf) o.push(`<ellipse cx="50" cy="35" rx="12" ry="5" fill="${s.scarf}"/><rect x="52" y="35" width="6" height="16" rx="3" fill="${s.scarf}"/>`);

  // ---- neck + head ----
  o.push(`<rect x="45" y="27" width="10" height="11" rx="3" fill="${skinD}"/>`);
  o.push(`<ellipse cx="50" cy="18" rx="11" ry="13" fill="${s.skin}"/>`);
  o.push(`<ellipse cx="39" cy="19" rx="1.8" ry="3" fill="${s.skin}"/><ellipse cx="61" cy="19" rx="1.8" ry="3" fill="${s.skin}"/>`);

  // ---- hair ----
  const hc = s.hairColor;
  if (s.hair === 'short') o.push(`<path d="M38.5,17 C37,2 63,2 61.5,17 C58,10 43,10 38.5,17Z" fill="${hc}"/>`);
  if (s.hair === 'fade') o.push(`<path d="M39,15 C38,4 62,4 61,15 C58,9 43,9 39,15Z" fill="${hc}"/>`);
  if (s.hair === 'long' || s.hair === 'braids') o.push(`<path d="M38.5,19 C36,2 64,2 61.5,19 C58,9 44,9 38.5,19Z" fill="${hc}"/>`);
  if (s.hair === 'braids') o.push(`<path d="M37,24 L34,50 M41,26 L39,52 M63,24 L66,50 M59,26 L61,52" stroke="${shade(hc, 0.25)}" stroke-width="1" stroke-dasharray="2 2"/>`);
  if (s.hair === 'ponytail') o.push(`<path d="M38.5,18 C37,2 63,2 61.5,18 C58,9 44,9 38.5,18Z" fill="${hc}"/>`);
  if (s.hair === 'bob') o.push(`<path d="M38,26 C33,2 67,2 62,26 L62,19 C58,9 44,9 38,19Z" fill="${hc}"/><path d="M36,17 C35,2 65,2 64,17 L65,30 L35,30Z" fill="${hc}" opacity="0"/>`);
  if (s.hair === 'curly') o.push([[40, 7], [46, 4], [54, 4], [60, 7], [37, 13], [63, 13], [38, 20], [62, 20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.4" fill="${hc}"/>`).join(''));
  if (s.hair === 'bun') o.push(`<circle cx="50" cy="2.5" r="5" fill="${hc}"/><path d="M38.5,17 C37,3 63,3 61.5,17 C58,9 43,9 38.5,17Z" fill="${hc}"/>`);

  // ---- face ----
  o.push(`<circle cx="45" cy="19" r="1.25" fill="#1f2937"/><circle cx="55" cy="19" r="1.25" fill="#1f2937"/>`);
  o.push(`<path d="M50,20 L49,24.5 L51.2,24.5" fill="none" stroke="${skinD}" stroke-width="1" stroke-linecap="round"/>`);
  o.push(`<path d="M46.5,27 Q50,29.5 53.5,27" fill="none" stroke="#7f1d1d" stroke-width="1.2" stroke-linecap="round"/>`);
  if (s.beard) o.push(`<path d="M39.5,21 C40,34 60,34 60.5,21 C57,28 43,28 39.5,21Z" fill="${hc}"/><path d="M46,26.5 Q50,25 54,26.5" fill="none" stroke="${hc}" stroke-width="1.6"/>`);
  if (s.shades) o.push(`<rect x="39.5" y="16" width="9.5" height="5.8" rx="2.4" fill="#0b0f19"/><rect x="51" y="16" width="9.5" height="5.8" rx="2.4" fill="#0b0f19"/><path d="M49,18 H51" stroke="#0b0f19" stroke-width="1.2"/><path d="M41,17.3 L44,17.3" stroke="#fff" stroke-opacity=".45" stroke-width="1"/>`);
  if (s.glasses) o.push(`<circle cx="45" cy="19" r="4.2" fill="none" stroke="#111827" stroke-width="1.1"/><circle cx="55" cy="19" r="4.2" fill="none" stroke="#111827" stroke-width="1.1"/><path d="M49.2,19 H50.8" stroke="#111827" stroke-width="1.1"/>`);

  // ---- headwear ----
  if (s.cap) {
    o.push(`<path d="M38,14.5 C37,0.5 63,0.5 62,14.5Z" fill="${s.cap}"/><ellipse cx="50" cy="14.6" rx="13.5" ry="2.6" fill="${shade(s.cap, -0.22)}"/><path d="M50,2 L50,13" stroke="${shade(s.cap, -0.22)}" stroke-width=".8"/>`);
  }
  if (s.beanie) o.push(`<path d="M38,14 C37,0 63,0 62,14Z" fill="${s.beanie}"/><rect x="37.4" y="11.5" width="25.2" height="4.4" rx="2.2" fill="${shade(s.beanie, -0.2)}"/><circle cx="50" cy="1.6" r="2.4" fill="${shade(s.beanie, 0.3)}"/>`);
  if (s.headphones) o.push(`<path d="M38.5,19 C37,0 63,0 61.5,19" fill="none" stroke="#e5e7eb" stroke-width="2.2"/><rect x="35.4" y="16" width="4.8" height="9.5" rx="2.4" fill="#f9fafb"/><rect x="59.8" y="16" width="4.8" height="9.5" rx="2.4" fill="#f9fafb"/>`);

  // ---- right arm (viewer's right): phone / bag / down ----
  const armR = (c: string, cuffSkin: boolean, path: string, hand: [number, number], skinPath: string) =>
    `<path d="${path}" fill="none" stroke="${c}" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>` +
    (cuffSkin ? `<path d="${skinPath}" fill="none" stroke="${s.skin}" stroke-width="6.5" stroke-linecap="round"/>` : '') +
    `<circle cx="${hand[0]}" cy="${hand[1]}" r="4.4" fill="${s.skin}"/>`;
  if (s.phone === 'chest') {
    o.push(armR(sleeve, !longSleeve, 'M66,41 L72,64 L60,58', [59.5, 57], 'M71.5,62 L61,57.5'));
    o.push(`<rect x="52.5" y="44" width="10.5" height="17" rx="2.2" fill="#0f172a" transform="rotate(8 58 52)"/><rect x="54" y="45.6" width="7.6" height="12.6" rx="1.4" fill="#7dd3fc" transform="rotate(8 58 52)"/><circle cx="59.8" cy="58.4" r="3.4" fill="${s.skin}"/>`);
  } else if (s.phone === 'ear') {
    o.push(armR(sleeve, !longSleeve, 'M66,41 L74,60 L64,30', [63.5, 28], 'M73,58 L64.5,31'));
    o.push(`<rect x="61.8" y="12" width="5" height="13" rx="1.6" fill="#0f172a" transform="rotate(12 64 18)"/>`);
  } else if (s.bag === 'shopping' || s.bag === 'paper' || s.bag === 'tote') {
    const c = s.bagColor || '#ef4444';
    o.push(armR(sleeve, !longSleeve, 'M66,41 L72,66 L71,83', [71, 86], 'M71.6,62 L71,82'));
    if (s.bag === 'paper') o.push(`<path d="M63,92 L83,92 L85,130 L61,130Z" fill="#d6a76b"/><path d="M63,92 L83,92 L84,100 L62,100Z" fill="#c4915a"/><path d="M69,100 L69,130" stroke="#b07d48" stroke-width="1"/>`);
    else if (s.bag === 'tote') o.push(`<rect x="61" y="96" width="22" height="26" rx="3" fill="${c}"/><rect x="66" y="103" width="12" height="3" rx="1.5" fill="#fff" opacity=".75"/><path d="M65,96 C65,86 79,86 79,96" fill="none" stroke="${shade(c, -0.25)}" stroke-width="2.4"/>`);
    else o.push(`<path d="M62,96 L82,96 L80,125 L64,125Z" fill="${c}"/><rect x="67" y="103" width="10" height="3" rx="1.5" fill="#fff" opacity=".8"/><path d="M66,96 C66,86 78,86 78,96" fill="none" stroke="${shade(c, -0.3)}" stroke-width="2.4"/>`);
    o.push(`<circle cx="71" cy="86.5" r="4.4" fill="${s.skin}"/>`);
  } else {
    o.push(armR(sleeve, !longSleeve, 'M66,41 L72,66 L70,86', [70, 89], 'M71.6,62 L70,85'));
    if (s.bag === 'cross') o.push(`<rect x="62" y="84" width="14" height="12" rx="3" fill="${s.bagColor || '#b45309'}"/>`);
  }

  const body = o.join('');
  const g = s.kid ? `<g transform="translate(50 150) scale(.74) translate(-50 -150)">${body}</g>` : body;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 150">${g}</svg>`;
}

const S = {
  light: '#f2cfb3', fair: '#f6d8c1', tan: '#d9a577', brown: '#a8714a', dark: '#6b4430',
};

// 12 designed people (European / US street style)
const CAST: Spec[] = [
  { skin: S.light, hair: 'short', hairColor: '#4a3426', top: 'hoodie', topColor: ['#64748b', '#334155', '#7c3aed'], bottom: 'jeans', bottomColor: '#2f4f7f', shoes: '#f8fafc', cap: '#dc2626', phone: 'chest' },
  { skin: S.fair, hair: 'long', hairColor: '#7a4b2a', top: 'jacket', topColor: '#65734b', under: '#f8fafc', bottom: 'jeans', bottomColor: '#3b5b8c', shoes: '#f8fafc', shades: true, bag: 'tote', bagColor: '#d6b98c' },
  { skin: S.light, hair: 'short', hairColor: '#2b2b2b', top: 'jacket', topColor: '#3b6aa0', under: '#e5e7eb', bottom: 'chinos', bottomColor: '#6b5b45', shoes: '#4b5563', beanie: '#f59e0b', beard: true, bag: 'backpack', bagColor: '#1f2937' },
  { skin: S.tan, hair: 'ponytail', hairColor: '#1f1a17', top: 'hoodie', topColor: '#a855f7', bottom: 'leggings', bottomColor: '#111827', shoes: '#f472b6', headphones: true, phone: 'chest' },
  { skin: S.fair, hair: 'fade', hairColor: '#5b4636', top: 'jacket', topColor: '#1e3a5f', under: '#f8fafc', bottom: 'chinos', bottomColor: '#d1c3a5', shoes: '#7c4a21', shades: true, bag: 'shopping', bagColor: '#ef4444' },
  { skin: S.fair, hair: 'bob', hairColor: '#e6c27a', top: 'dress', topColor: '#facc15', bottom: 'jeans', bottomColor: '#111', shoes: '#f8fafc', shades: true, bag: 'cross', bagColor: '#7c2d12' },
  { skin: S.tan, hair: 'short', hairColor: '#2a1d14', top: 'tee', topColor: ['#38bdf8', '#34d399', '#fb923c'], bottom: 'shorts', bottomColor: '#475569', shoes: '#ef4444', cap: '#2563eb', bag: 'backpack', bagColor: '#f59e0b', kid: true },
  { skin: S.light, hair: 'bald', hairColor: '#cbd5e1', top: 'cardigan', topColor: '#4d7c5b', under: '#f1f5f9', bottom: 'chinos', bottomColor: '#57534e', shoes: '#44403c', glasses: true, beard: true },
  { skin: S.brown, hair: 'curly', hairColor: '#1a1210', top: 'coat', topColor: '#b91c1c', bottom: 'leggings', bottomColor: '#111827', shoes: '#1f2937', scarf: '#f5f5f4', phone: 'ear' },
  { skin: S.dark, hair: 'fade', hairColor: '#0f0b09', top: 'jacket', topColor: '#18181b', under: '#f8fafc', bottom: 'jeans', bottomColor: '#374151', shoes: '#f8fafc', headphones: true, phone: 'chest' },
  { skin: S.fair, hair: 'bun', hairColor: '#8b5a2b', top: 'shirt', topColor: ['#b91c1c', '#1d4ed8'], bottom: 'jeans', bottomColor: '#1e3a8a', shoes: '#78350f', beard: true, bag: 'paper' },
  { skin: S.dark, hair: 'braids', hairColor: '#1a0f0a', top: 'jacket', topColor: '#f97316', under: '#fff', bottom: 'jeans', bottomColor: '#1f2937', shoes: '#f8fafc', shades: true, bag: 'shopping', bagColor: '#6366f1' },
];

const randomAvatarSrc = (exclude?: number): { src: string; id: number } => {
  let id = Math.floor(Math.random() * CAST.length);
  if (id === exclude) id = (id + 1) % CAST.length;
  return { src: 'data:image/svg+xml;utf8,' + encodeURIComponent(avatar(CAST[id])), id };
};

