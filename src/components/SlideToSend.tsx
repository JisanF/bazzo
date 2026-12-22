import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { ArrowRight, Loader2, Send } from 'lucide-react';

const KNOB = 48; // black circle size in px
const PAD = 4;

interface Props {
  /** Called when the circle reaches the end. Return false to snap it back (e.g. the form is invalid). */
  onComplete: () => boolean;
  busy?: boolean;
  disabled?: boolean;
  label?: string;
  /** 'glass' = white glass (contact page). 'flame' = light green track, black outline, black circle with arrow (checkout). */
  variant?: 'glass' | 'flame';
  /** flame only: any truthy value turns on the slow swipe demo (circle slides across, arrows flow, then the label rises in). It repeats until the person touches the button. */
  hint?: string | boolean;
}

const CSS = `
.sl-neon{animation:slNeon 2s ease-in-out infinite}
@keyframes slNeon{0%,100%{box-shadow:0 0 8px rgba(57,255,20,.45),inset 0 0 0 1px rgba(57,255,20,.3)}50%{box-shadow:0 0 24px rgba(57,255,20,.95),inset 0 0 0 1px rgba(57,255,20,.6)}}
@media(prefers-reduced-motion:reduce){.sl-neon{animation:none}}
.sl-demo{animation:slDemo 7s cubic-bezier(.45,0,.25,1) infinite}
@keyframes slDemo{
  0%,6%{transform:translateX(0);box-shadow:0 0 0 0 rgba(57,255,20,0)}
  42%{transform:translateX(var(--d));box-shadow:0 0 0 0 rgba(57,255,20,0)}
  46%{transform:translateX(var(--d));box-shadow:0 0 0 9px rgba(57,255,20,.35),0 0 28px rgba(57,255,20,.95)}
  51%{transform:translateX(var(--d));box-shadow:0 0 0 0 rgba(57,255,20,0)}
  66%,100%{transform:translateX(0);box-shadow:0 0 0 0 rgba(57,255,20,0)}
}
.sl-trail{animation:slTrail 7s cubic-bezier(.45,0,.25,1) infinite}
@keyframes slTrail{0%,6%{width:56px}42%,51%{width:calc(var(--d) + 56px)}66%,100%{width:56px}}
.sl-chevs{animation:slChevs 7s ease-in-out infinite}
@keyframes slChevs{0%{opacity:0}8%,38%{opacity:1}44%,100%{opacity:0}}
.sl-chev{animation:slChev 1.3s ease-in-out infinite;filter:drop-shadow(0 0 6px #39ff14)}
@keyframes slChev{0%,100%{opacity:.12;transform:translateX(-5px)}50%{opacity:1;transform:translateX(5px)}}
.sl-price{animation:slPrice 7s cubic-bezier(.2,.8,.2,1) infinite}
@keyframes slPrice{
  0%,58%{opacity:0;transform:translateY(14px) scale(.94);filter:blur(6px)}
  68%,88%{opacity:1;transform:none;filter:blur(0)}
  96%,100%{opacity:0;transform:translateY(-10px) scale(.97);filter:blur(4px)}
}
@media(prefers-reduced-motion:reduce){.sl-demo,.sl-trail,.sl-chevs,.sl-chev,.sl-price{animation:none}}
`;

/** Slide the black circle to the end to send. Glass track with the same pulsing glow as the Track button. */
export function SlideToSend({ onComplete, busy = false, disabled = false, label = 'Slide to send', variant = 'glass', hint }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const startX = useRef(0);
  const [x, setX] = useState(0);
  const [drag, setDrag] = useState(false);
  const [hintOn, setHintOn] = useState(true);
  const [dist, setDist] = useState(0);

  const maxX = () => Math.max(1, (trackRef.current?.clientWidth ?? 0) - KNOB - PAD * 2);

  // how far the demo slides (almost the whole track)
  useEffect(() => {
    const measure = () => setDist(maxX() * 0.88);
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // no demo for people who asked their phone for less motion
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setHintOn(false);
  }, []);

  // Return to the start once sending is over (success replaces the form, error brings it back).
  useEffect(() => {
    if (!busy) setX(0);
  }, [busy]);

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (busy || disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setHintOn(false); // the person found the slider, stop the demo
    startX.current = e.clientX - x;
    setDrag(true);
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    if (!drag) return;
    setX(Math.min(maxX(), Math.max(0, e.clientX - startX.current)));
  };
  const up = () => {
    if (!drag) return;
    setDrag(false);
    if (x >= maxX() * 0.85) {
      setX(maxX());
      if (!onComplete()) setX(0);
    } else {
      setX(0);
    }
  };
  const key = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!busy && !disabled) {
        setX(maxX());
        if (!onComplete()) setX(0);
      }
    }
  };

  const progress = Math.min(1, x / maxX());
  const flame = variant === 'flame';
  const demo = flame && !!hint && hintOn && !busy && !disabled && !drag && x === 0;

  return (
    <div
      ref={trackRef}
      className={`select-none overflow-hidden rounded-full ${flame ? 'sl-neon' : 'animate-glow'}`}
      style={{
        position: 'relative',
        height: KNOB + PAD * 2 + 2,
        border: flame ? '1px solid #39ff14' : '1px solid rgba(255,255,255,.95)',
        background: flame
          ? 'linear-gradient(135deg,#1b1b1b,#050505 55%,#1b1b1b)'
          : 'radial-gradient(120% 100% at 15% 0%,#ffffff 0%,transparent 55%),' +
            'radial-gradient(100% 100% at 90% 100%,rgba(190,215,255,.65),transparent 60%),' +
            'linear-gradient(135deg,#ffffff,#e9edf5 48%,#ffffff)',
        opacity: disabled ? 0.6 : 1,
        ...({ '--d': `${dist}px` } as CSSProperties),
      }}
    >
      <style>{CSS}</style>
      {/* soft dark trail behind the circle */}
      <div
        aria-hidden="true"
        className={demo ? 'sl-trail' : undefined}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: x + KNOB + PAD * 2,
          borderRadius: 9999,
          background: flame
            ? demo
              ? 'linear-gradient(90deg,rgba(57,255,20,0),rgba(57,255,20,.3))'
              : 'linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.12))'
            : 'linear-gradient(90deg,rgba(0,0,0,0),rgba(0,0,0,.14))',
          transition: drag ? 'none' : 'width .3s cubic-bezier(.34,1.56,.64,1)',
        }}
      />
      {demo && (
        <div
          aria-hidden="true"
          className="sl-chevs"
          style={{ position: 'absolute', inset: 0, paddingLeft: KNOB + PAD * 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, pointerEvents: 'none' }}
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <ArrowRight key={i} size={26} strokeWidth={3} className="sl-chev text-[#39ff14]" style={{ animationDelay: `${i * 0.17}s` }} />
          ))}
        </div>
      )}
      <span
        className={`pointer-events-none text-base font-black ${flame ? 'text-white' : 'text-ink'}`}
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          paddingLeft: KNOB,
          opacity: busy ? 1 : 1 - progress * 1.3,
        }}
      >
        {busy ? 'Sending...' : demo ? <span className="sl-price">{label}</span> : label}
        {!busy && !flame && <ArrowRight size={18} />}
      </span>
      <button
        type="button"
        aria-label={label}
        disabled={disabled}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
        className={`${demo ? 'sl-demo ' : ''}flex items-center justify-center rounded-full ${flame ? '' : 'bg-black'} text-white shadow-lg outline-none focus-visible:ring-2 focus-visible:ring-flame-500 `}
        style={{
          position: 'absolute',
          left: PAD,
          top: PAD,
          width: KNOB,
          height: KNOB,
          transform: `translateX(${x}px)`,
          transition: drag ? 'none' : 'transform .3s cubic-bezier(.34,1.56,.64,1)',
          touchAction: 'none',
          cursor: drag ? 'grabbing' : 'grab',
          ...(flame ? { background: 'linear-gradient(135deg,#FB7C3C,#C93F08)' } : {}),
        }}
      >
        {busy ? <Loader2 size={20} className="animate-spin" /> : flame ? <ArrowRight size={22} strokeWidth={2.4} /> : <Send size={20} />}
      </button>
    </div>
  );
}
