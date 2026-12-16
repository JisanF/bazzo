import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from 'react';

/* Frosted-glass pane inspired by the Vitra glass pricing cards:
   blurred glass, a bright rim light around the edge, and (optionally) a
   gentle tilt + glare that follows the mouse, or a glowing outline.
   No extra packages. Tilt is mouse-only, so touch screens stay still and fast.
   Render <GlassStyles /> once on any page that uses <GlassPane />. */

type GlassPaneProps = {
  children: ReactNode;
  className?: string;
  /** Max tilt in degrees on mouse hover. 0 = no tilt (use this for forms). */
  tilt?: number;
  /** Pulsing orange glow around the outline (same feel as the site's glow buttons). */
  glow?: boolean;
  style?: CSSProperties;
};

export function GlassPane({ children, className = '', tilt = 0, glow = false, style }: GlassPaneProps) {
  const ref = useRef<HTMLDivElement>(null);

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || !tilt || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty('--ry', `${((px - 0.5) * tilt).toFixed(2)}deg`);
    el.style.setProperty('--rx', `${((0.5 - py) * tilt * 0.8).toFixed(2)}deg`);
    el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
    el.style.setProperty('--go', '1');
  };

  const leave = () => {
    const el = ref.current;
    if (!el || !tilt) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--go', '0');
  };

  return (
    <div
      ref={ref}
      className={`gp${glow ? ' gp-glow' : ''} ${className}`}
      style={style}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      <div className="gp-in">{children}</div>
    </div>
  );
}

/** Inline style for a "liquid glass" fill inside <GlowButton>: a translucent orange body,
    a bright top reflection and a warm light that drifts slowly (see .liquid-btn below). */
export const LIQUID_BUTTON: CSSProperties = {
  backgroundImage:
    'radial-gradient(120% 90% at 20% 0%,rgba(255,255,255,.5),rgba(255,255,255,0) 55%),' +
    'radial-gradient(90% 80% at 90% 110%,rgba(255,226,180,.6),rgba(255,226,180,0) 60%),' +
    'linear-gradient(135deg,rgba(251,124,60,.9),rgba(201,63,8,.85))',
  backgroundSize: '160% 160%, 150% 150%, 100% 100%',
  boxShadow:
    'inset 0 1px 1.5px rgba(255,255,255,.85),inset 0 -10px 18px rgba(255,255,255,.16),inset 0 0 0 1px rgba(255,255,255,.22),0 12px 26px -10px rgba(201,63,8,.6)',
  textShadow: '0 1px 2px rgba(120,30,0,.35)',
  fontWeight: 700,
};

export function GlassStyles() {
  return <style>{CSS}</style>;
}

const CSS = `
.gp{position:relative;border-radius:24px;
  background:linear-gradient(145deg,rgba(255,255,255,.82),rgba(255,255,255,.5));
  -webkit-backdrop-filter:blur(14px) saturate(1.5);backdrop-filter:blur(14px) saturate(1.5);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.95),0 18px 40px -20px rgba(201,63,8,.32);
  transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));
  transition:transform .5s cubic-bezier(.22,1,.36,1)}
.gp:hover{transition-duration:.12s}
/* rim light: a thin bright edge that fades to orange, like light catching the glass */
.gp::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1.5px;pointer-events:none;
  background:conic-gradient(from 210deg,rgba(255,255,255,.95),rgba(251,124,60,.5),rgba(255,255,255,.25),rgba(253,168,115,.6),rgba(255,255,255,.95));
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;
  mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude}
/* glare that follows the mouse */
.gp::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;
  background:radial-gradient(220px circle at var(--gx,50%) var(--gy,0%),rgba(255,255,255,.7),transparent 65%);
  opacity:var(--go,0);transition:opacity .4s}
.gp-in{position:relative;z-index:1}
/* glowing outline: a solid orange ring that pulses */
.gp-glow{animation:gpGlow 2s ease-in-out infinite}
@keyframes gpGlow{
  0%,100%{box-shadow:inset 0 1px 0 rgba(255,255,255,.95),0 0 0 2px rgba(251,124,60,.55),0 0 10px rgba(234,88,12,.35),0 18px 40px -20px rgba(201,63,8,.32)}
  50%{box-shadow:inset 0 1px 0 rgba(255,255,255,.95),0 0 0 2px rgba(249,106,31,.95),0 0 26px rgba(234,88,12,.75),0 18px 40px -20px rgba(201,63,8,.32)}}
/* liquid button: the light inside the glass drifts slowly */
.liquid-btn{animation:liquidMove 7s ease-in-out infinite}
@keyframes liquidMove{
  0%,100%{background-position:0% 0%,100% 100%,0 0}
  50%{background-position:100% 40%,0% 60%,0 0}}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.gp{background:rgba(255,255,255,.92)}}
@media(prefers-reduced-motion:reduce){
  .gp{transform:none!important;transition:none}.gp::after{display:none}
  .liquid-btn{animation:none}
  .gp-glow{animation:none;box-shadow:inset 0 1px 0 rgba(255,255,255,.95),0 0 0 2px rgba(249,106,31,.8),0 0 16px rgba(234,88,12,.5)}}
`;
