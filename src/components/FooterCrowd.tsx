import { useStore } from '../context/StoreContext';

/* Walking crowd of shoppers with small "what are they doing" labels above their heads.
   Put <FooterCrowd /> as the first thing inside <footer> in Footer.tsx */

const EN = ['Visiting the site', 'Buying a product', 'Watching an item', 'Adding to cart', 'Paying with bKash', 'Tracking an order', 'Hunting a deal'];
const BN = ['সাইট ঘুরে দেখছেন', 'পণ্য কিনছেন', 'পণ্য দেখছেন', 'কার্টে যোগ করছেন', 'বিকাশে পেমেন্ট করছেন', 'অর্ডার ট্র্যাক করছেন', 'অফার খুঁজছেন'];

const W = '#fff';

function Person({ kind, delay }: { kind: number; delay: number }) {
  const stripes = kind === 1 || kind === 4;
  return (
    <g>
      <g className="fc-bob" style={{ animationDelay: `${delay}s` }}>
        {/* hair behind head */}
        {kind === 0 && <circle cx="0" cy="-8" r="46" fill="#000" stroke={W} strokeWidth="3" />}
        {kind === 2 && <path d="M-34,-6 C-34,-46 34,-46 34,-6 C34,30 40,60 40,80 L-40,80 C-40,60 -34,30 -34,-6Z" fill="#000" stroke={W} strokeWidth="3" />}
        {kind === 4 && <circle cx="0" cy="-42" r="12" fill="#000" stroke={W} strokeWidth="3" />}
        {/* body */}
        <path d="M-50,120 C-50,52 -28,38 0,38 C28,38 50,52 50,120Z" fill="#000" stroke={W} strokeWidth="3" />
        {stripes && [58, 72, 86, 100].map((yy) => <path key={yy} d={`M-46,${yy} H46`} stroke={W} strokeWidth="3" />)}
        {kind === 3 && <path d="M-14,40 L0,64 L14,40" fill="none" stroke={W} strokeWidth="3" />}
        {/* head */}
        <rect x="-8" y="22" width="16" height="20" fill="#000" stroke={W} strokeWidth="3" />
        <ellipse cx="0" cy="0" rx="27" ry="30" fill="#000" stroke={W} strokeWidth="3" />
        {/* hair front */}
        {kind === 1 && <path d="M-30,-4 C-34,-44 34,-44 30,-4 C22,-24 -22,-24 -30,-4Z" fill={W} />}
        {kind === 3 && <path d="M-30,-8 C-30,-44 30,-44 30,-8 Z M-34,-8 H46" fill="#000" stroke={W} strokeWidth="3" />}
        {kind === 5 && <path d="M-26,8 C-24,34 24,34 26,8 C14,22 -14,22 -26,8Z" fill={W} />}
        {kind === 2 && <ellipse cx="0" cy="0" rx="22" ry="25" fill="#000" stroke={W} strokeWidth="3" />}
        {/* glasses / eyes */}
        {kind === 1 || kind === 5 ? (
          <path d="M-22,-6 H-4 V6 H-22Z M4,-6 H22 V6 H4Z M-4,-1 H4" fill={W} stroke={W} strokeWidth="3" strokeLinejoin="round" />
        ) : kind === 0 || kind === 3 ? (
          <g fill="none" stroke={W} strokeWidth="3">
            <circle cx="-10" cy="-2" r="8" /><circle cx="10" cy="-2" r="8" /><path d="M-2,-2 H2" />
          </g>
        ) : (
          <g fill={W}><circle className="fc-blink" cx="-9" cy="-3" r="2.8" /><circle className="fc-blink" cx="9" cy="-3" r="2.8" /></g>
        )}
        <path d="M-8,12 Q0,20 8,12" fill="none" stroke={W} strokeWidth="3" strokeLinecap="round" />
      </g>
    </g>
  );
}


// kind = look, s = size, b = height from the bottom (px), dur = seconds to cross, dir = walking direction, tag = label index (-1 = none)
const WALKERS = [
  { kind: 0, s: 0.78, b: 46, dur: 38, dir: 1,  tag: -1 },
  { kind: 3, s: 0.8,  b: 50, dur: 44, dir: -1, tag: 2 },
  { kind: 5, s: 0.76, b: 44, dur: 40, dir: 1,  tag: -1 },
  { kind: 2, s: 0.8,  b: 48, dur: 46, dir: -1, tag: -1 },
  { kind: 4, s: 0.78, b: 45, dur: 42, dir: 1,  tag: 3 },
  { kind: 1, s: 1,    b: 8,  dur: 30, dir: 1,  tag: 0 },
  { kind: 0, s: 1.08, b: 0,  dur: 34, dir: -1, tag: 1 },
  { kind: 2, s: 1,    b: 10, dur: 36, dir: 1,  tag: -1 },
  { kind: 5, s: 1.05, b: 2,  dur: 32, dir: -1, tag: 4 },
  { kind: 3, s: 1,    b: 12, dur: 38, dir: 1,  tag: 5 },
  { kind: 4, s: 1.06, b: 0,  dur: 29, dir: -1, tag: -1 },
  { kind: 1, s: 0.96, b: 14, dur: 41, dir: -1, tag: 6 },
];

export default function FooterCrowd() {
  const { lang } = useStore();
  const tags = lang === 'bn' ? BN : EN;
  return (
    <section className="fc" aria-hidden="true">
      <style>{CSS}</style>
      <div className="fc-walkers">
        {WALKERS.map((w, i) => (
          <div
            key={i}
            className="fc-walker"
            style={{
              ['--s' as string]: w.s,
              bottom: w.b,
              zIndex: Math.round(w.s * 10),
              animationDuration: `${w.dur}s`,
              animationDelay: `${-(((i * 0.618) % 1) * w.dur).toFixed(2)}s`,
              animationDirection: w.dir > 0 ? 'normal' : 'reverse',
            }}
          >
            {w.tag >= 0 && (
              <div className="fc-tag"><span>{tags[w.tag]}</span><i /></div>
            )}
            <svg viewBox="-55 -56 110 182" style={{ transform: `scaleX(${w.dir})` }}>
              <Person kind={w.kind} delay={(i % 5) * 0.27} />
            </svg>
          </div>
        ))}
      </div>
    </section>
  );
}

const CSS = `
.fc{position:relative;overflow:hidden;background:radial-gradient(60% 70% at 50% 0%,rgba(249,106,31,.22),rgba(0,0,0,0) 70%),#000;margin:-1px 0 0;border-radius:0 0 28px 28px}
.fc-walkers{position:relative;height:200px;container-type:inline-size}
@media(min-width:900px){.fc-walkers{height:230px}}
.fc-walker{position:absolute;left:0;width:calc(80px * var(--s));display:flex;flex-direction:column;align-items:center;animation:fcWalk linear infinite;will-change:transform}
.fc-walker svg{display:block;width:100%;height:auto;overflow:visible}
.fc-tag{display:flex;flex-direction:column;align-items:center;margin-bottom:2px;animation:fcTag 3.2s ease-in-out infinite}
.fc-tag span{white-space:nowrap;font:700 10.5px/1 Poppins,system-ui,sans-serif;color:#fff;padding:5px 9px;border-radius:999px;background:linear-gradient(135deg,#FB7C3C,#C93F08);box-shadow:0 4px 14px rgba(249,106,31,.45)}
.fc-tag i{width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:6px solid #D9490B}
.fc-bob{animation:fcBob .9s ease-in-out infinite;transform-box:fill-box}
.fc-blink{animation:fcBlink 4.5s infinite;transform-box:fill-box;transform-origin:center}
@keyframes fcWalk{from{transform:translate3d(-130px,0,0)}to{transform:translate3d(calc(100cqw + 50px),0,0)}}
@keyframes fcBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes fcTag{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@keyframes fcBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
@media(prefers-reduced-motion:reduce){.fc-walker,.fc-bob,.fc-blink,.fc-tag{animation:none}.fc-walker{left:calc(var(--s) * 30%)}}
`;
