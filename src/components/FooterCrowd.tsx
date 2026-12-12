import { useEffect, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext';

/* Floo-style walking crowd (the people images are the ones from the Floo component) with
   "what are they doing" chat popups in Floo colours.
   Footer.tsx already renders <FooterCrowd /> as the first child of <footer>. */

const PEEPS = [
  '381d6479-f5b5-49ca-82f3-474c87c62996',
  '9df39fca-20db-4273-bf7e-488d04a13321',
  '3c8ee64a-67b3-4a2c-84d5-c665c725e7c5',
  '3ccafa92-f479-4885-a6fb-0af92993b7f6',
  '735686b6-9bd5-4ab1-9fe6-59c50b5e2eb0',
  '3f775475-8920-4f55-b7c1-16bf192a0b1f',
  'b56ceaf5-7fb3-40a2-bb1a-d41c547c71ca',
  '4bd0452d-b321-4488-b57a-0c52dc73ceb1',
  '5d3553c5-a46f-4238-bcb5-02ff60b0f907',
  '6669baf9-e6d8-476b-abd4-e3d52517aee8',
  '2a2fffcb-9e4e-4610-a2ec-c2c334e29001',
  '742a5c0b-c77f-4ab3-96eb-dbca387f5ff8',
  'da0b3073-d6fd-46d2-a1f6-747fbfedf2b1',
  'd9738cd5-9685-47c4-9eab-e004c4d83776',
  '706557e0-8408-4b07-bcab-2968cf4c493e',
].map((id) => `https://floo.design/api/a/${id}.svg`);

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
  const far = mobile ? 46 : 62;
  const front = mobile ? 84 : 116;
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
    el.style.cssText = `width:${w.toFixed(1)}px;height:${(w * 1.35).toFixed(1)}px;bottom:${((1 - d) * lift).toFixed(1)}px;z-index:${Math.round(d * 100)}`;
    img.src = PEEPS[Math.floor(Math.random() * PEEPS.length)];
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
.fc-p img{display:block;width:100%;height:100%;user-select:none}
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
