import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { GlowButton } from './GlowButton';

/* A crowd of hand-drawn shoppers (line art) with a typing search box.
   Put <FooterCrowd /> as the first thing inside <footer> in Footer.tsx */

const EN = ['sneakers for Eid', 'wireless headphones', 'a gift for mom', 'summer panjabi', 'a smart watch', 'something for my home'];
const BN = ['ঈদের জন্য জুতা', 'ওয়্যারলেস হেডফোন', 'মায়ের জন্য উপহার', 'গরমের পাঞ্জাবি', 'একটি স্মার্ট ঘড়ি', 'ঘরের জন্য কিছু'];

const W = '#fff';

function Person({ x, y, s, kind, delay }: { x: number; y: number; s: number; kind: number; delay: number }) {
  const stripes = kind === 1 || kind === 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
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

// back row (small, higher) and front row (bigger, lower) across a 640 wide scene
const BACK = [[40, 128, .8, 3], [112, 120, .8, 0], [184, 126, .8, 5], [256, 120, .8, 2], [328, 126, .8, 4], [400, 120, .8, 1], [472, 128, .8, 3], [544, 120, .8, 0], [610, 126, .8, 5]];
const FRONT = [[0, 168, 1, 1], [78, 172, 1.05, 4], [160, 166, 1, 0], [244, 172, 1.05, 2], [320, 166, 1, 5], [398, 172, 1.05, 3], [480, 166, 1, 1], [560, 172, 1.05, 0], [640, 168, 1, 4]];

export default function FooterCrowd() {
  const { lang } = useStore();
  const navigate = useNavigate();
  const phrases = lang === 'bn' ? BN : EN;
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);
  const [del, setDel] = useState(false);
  const [text, setText] = useState('');

  useEffect(() => {
    const full = phrases[i % phrases.length];
    const t = setTimeout(() => {
      if (!del && n < full.length) setN(n + 1);
      else if (!del) setDel(true);
      else if (n > 0) setN(n - 1);
      else { setDel(false); setI(i + 1); }
    }, !del && n === full.length ? 1400 : del ? 28 : 70);
    return () => clearTimeout(t);
  }, [n, del, i, phrases]);

  const go = (e: React.FormEvent) => {
    e.preventDefault();
    const q = text.trim() || phrases[i % phrases.length].slice(0, n);
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  return (
    <section className="fc" aria-label="Bazzo">
      <style>{CSS}</style>
      <div className="fc-top">
        <h3 className="fc-title">{lang === 'bn' ? 'যা চান, সব এক জায়গায়।' : 'Find it. Love it. Get it.'}</h3>
        <p className="fc-sub">{lang === 'bn' ? 'সারা বাংলাদেশে ক্যাশ অন ডেলিভারি — খুঁজুন, অর্ডার করুন, নিশ্চিন্ত থাকুন।' : 'Cash on delivery across Bangladesh — search, order, relax.'}</p>
        <form className="fc-box" onSubmit={go}>
          <input
            className="fc-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder=""
            aria-label="search"
          />
          {!text && (
            <span className="fc-typed" aria-hidden="true">
              {lang === 'bn' ? 'আমি খুঁজছি ' : "I'm looking for "}
              <b>{phrases[i % phrases.length].slice(0, n)}</b>
              <i />
            </span>
          )}
          <GlowButton type="submit" className="fc-go" style={{ fontSize: 13 }}>{lang === 'bn' ? 'খুঁজুন' : 'Shop'}</GlowButton>
        </form>
      </div>
      <svg className="fc-crowd" viewBox="0 0 640 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        {BACK.map(([x, y, s, k], idx) => <Person key={'b' + idx} x={x} y={y} s={s} kind={k} delay={idx * 0.23} />)}
        {FRONT.map(([x, y, s, k], idx) => <Person key={'f' + idx} x={x} y={y} s={s} kind={k} delay={idx * 0.31 + 0.1} />)}
      </svg>
    </section>
  );
}

const CSS = `
.fc{position:relative;overflow:hidden;background:radial-gradient(60% 55% at 50% 0%,rgba(249,106,31,.28),rgba(0,0,0,0) 70%),#000;color:#fff;margin:-1px 0 0;border-radius:0 0 28px 28px}
.fc-top{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;text-align:center;padding:34px 16px 0}
.fc-title{font-family:Georgia,'Times New Roman',serif;font-style:italic;font-weight:700;font-size:clamp(26px,6.5vw,40px);line-height:1.1;margin:0}
.fc-sub{margin:10px 0 0;font-size:12.5px;line-height:1.5;color:rgba(255,255,255,.62);max-width:460px}
.fc-box{position:relative;margin-top:20px;width:100%;max-width:520px;display:flex;align-items:center;gap:8px;padding:8px 8px 8px 16px;border-radius:999px;background:rgba(24,24,27,.85);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14),0 10px 40px rgba(249,106,31,.25);backdrop-filter:blur(6px)}
.fc-input{flex:1;min-width:0;background:transparent;border:0;outline:0;color:#fff;font:inherit;font-size:14px;padding:10px 0;position:relative;z-index:1}
.fc-typed{position:absolute;left:16px;right:96px;top:50%;transform:translateY(-50%);text-align:left;font-size:14px;color:rgba(255,255,255,.5);white-space:nowrap;overflow:hidden;text-overflow:clip;pointer-events:none}
.fc-typed b{color:#fff;font-weight:600}
.fc-typed i{display:inline-block;width:2px;height:1.05em;background:#FB7C3C;margin-left:2px;vertical-align:-.15em;animation:fcCaret 1s steps(1) infinite}
.fc-go{padding:.8em 1.7em !important;flex-shrink:0;font-weight:700}
.fc-crowd{position:relative;z-index:1;display:block;width:100%;height:clamp(150px,44vw,230px);margin-top:-6px}
@media(min-width:900px){.fc-crowd{width:min(100%,860px);margin-left:auto;margin-right:auto;height:230px;-webkit-mask-image:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent);mask-image:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)}.fc-top{padding-top:44px}}
.fc-bob{animation:fcBob 2.6s ease-in-out infinite;transform-box:fill-box}
.fc-blink{animation:fcBlink 4.5s infinite;transform-box:fill-box;transform-origin:center}
@keyframes fcBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes fcBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
@keyframes fcCaret{50%{opacity:0}}
@media(prefers-reduced-motion:reduce){.fc-bob,.fc-blink,.fc-typed i{animation:none}}
`;
