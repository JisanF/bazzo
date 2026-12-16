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
@property --gp-angle {
  syntax: "<angle>";
  initial-value: 0deg;
  inherits: false;
}

.gp {
  position: relative;
  isolation: isolate;
  border-radius: 24px;
  background: linear-gradient(
    145deg,
    rgba(255,255,255,.72),
    rgba(255,255,255,.38)
  );
  -webkit-backdrop-filter: blur(22px) saturate(1.55);
  backdrop-filter: blur(22px) saturate(1.55);

  box-shadow:
    inset 0 1px 0 rgba(255,255,255,.85),
    inset 0 0 25px rgba(255,255,255,.12),
    0 18px 45px -24px rgba(201,63,8,.28);

  transform: perspective(1000px)
    rotateX(var(--rx,0deg))
    rotateY(var(--ry,0deg));

  transition: transform .5s cubic-bezier(.22,1,.36,1);
}

.gp:hover {
  transition-duration: .15s;
}

/* Subtle glass rim on normal cards */
.gp::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1px;
  pointer-events: none;
  z-index: 2;

  background: linear-gradient(
    145deg,
    rgba(255,255,255,.9),
    rgba(251,124,60,.24) 45%,
    rgba(255,255,255,.55)
  );

  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
}

/* Moving light around the glowing card */
.gp-glow::before {
  padding: 1.8px;

  background: conic-gradient(
    from var(--gp-angle),
    rgba(255,255,255,.12) 0deg,
    rgba(255,255,255,.12) 220deg,
    rgba(255,150,90,.65) 245deg,
    rgba(255,255,255,1) 265deg,
    rgba(255,115,45,1) 280deg,
    rgba(255,175,110,.7) 300deg,
    rgba(255,255,255,.12) 330deg,
    rgba(255,255,255,.12) 360deg
  );

  animation: gpRotate 5s linear infinite;

  filter: drop-shadow(0 0 3px rgba(249,106,31,.65));
}

@keyframes gpRotate {
  to {
    --gp-angle: 360deg;
  }
}

/* Soft external orange aura */
.gp-glow {
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,.85),
    0 0 9px rgba(234,88,12,.18),
    0 0 22px rgba(234,88,12,.14),
    0 18px 45px -24px rgba(201,63,8,.3);
}

/* Subtle mouse-following reflection */
.gp::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  z-index: 0;

  background: radial-gradient(
    260px circle at var(--gx,50%) var(--gy,0%),
    rgba(255,255,255,.38),
    transparent 70%
  );

  opacity: var(--go,0);
  transition: opacity .4s;
}

.gp-in {
  position: relative;
  z-index: 1;
}

/* Liquid glass button */
.liquid-btn {
  animation: liquidMove 7s ease-in-out infinite;
}

@keyframes liquidMove {
  0%,100% {
    background-position: 0% 0%,100% 100%,0 0;
  }
  50% {
    background-position: 100% 40%,0% 60%,0 0;
  }
}

@supports not (
  (backdrop-filter: blur(1px)) or
  (-webkit-backdrop-filter: blur(1px))
) {
  .gp {
    background: rgba(255,255,255,.92);
  }
}

@media (prefers-reduced-motion: reduce) {
  .gp {
    transform: none !important;
    transition: none;
  }

  .gp::after {
    display: none;
  }

  .gp-glow::before,
  .liquid-btn {
    animation: none;
  }

  .gp-glow::before {
    background: linear-gradient(
      145deg,
      rgba(255,255,255,.9),
      rgba(251,124,60,.8),
      rgba(255,255,255,.9)
    );
  }
}
`;
