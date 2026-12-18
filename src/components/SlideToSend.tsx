import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ArrowRight, Loader2, Send } from 'lucide-react';

const KNOB = 48; // black circle size in px
const PAD = 4;

interface Props {
  /** Called when the circle reaches the end. Return false to snap it back (e.g. the form is invalid). */
  onComplete: () => boolean;
  busy?: boolean;
  disabled?: boolean;
  label?: string;
  /** 'glass' = white glass (contact page). 'flame' = bold orange, extra eye-catching (checkout). */
  variant?: 'glass' | 'flame';
}

const CSS = `
.sl-flame{animation:slGlow 1.8s ease-in-out infinite}
@keyframes slGlow{
  0%,100%{box-shadow:0 0 10px rgba(255,106,0,.55),0 8px 22px -8px rgba(255,90,0,.6)}
  50%{box-shadow:0 0 28px rgba(255,140,0,.95),0 8px 30px -6px rgba(255,90,0,.85)}}
.sl-shimmer{color:transparent;background:linear-gradient(100deg,#fff 0%,#fff 38%,#7a2300 50%,#fff 62%,#fff 100%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;animation:slShimmer 2.2s linear infinite}
@keyframes slShimmer{from{background-position:120% 0}to{background-position:-120% 0}}
.sl-chev{display:inline-flex;margin-left:2px}
.sl-chev i{font-style:normal;font-size:24px;line-height:1;color:#fff;animation:slChev 1.2s ease-in-out infinite}
.sl-chev i:nth-child(2){animation-delay:.15s}.sl-chev i:nth-child(3){animation-delay:.3s}
@keyframes slChev{0%,100%{opacity:.25}50%{opacity:1}}
.sl-ping{animation:slPing 1.6s ease-out infinite}
@keyframes slPing{0%{box-shadow:0 0 0 0 rgba(255,255,255,.85)}80%,100%{box-shadow:0 0 0 14px rgba(255,255,255,0)}}
@media(prefers-reduced-motion:reduce){.sl-flame,.sl-shimmer,.sl-chev i,.sl-ping{animation:none}.sl-shimmer{color:#fff;background:none}}
`;

/** Slide the black circle to the end to send. Glass track with the same pulsing glow as the Track button. */
export function SlideToSend({ onComplete, busy = false, disabled = false, label = 'Slide to send', variant = 'glass' }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const startX = useRef(0);
  const [x, setX] = useState(0);
  const [drag, setDrag] = useState(false);

  const maxX = () => Math.max(1, (trackRef.current?.clientWidth ?? 0) - KNOB - PAD * 2);

  // Return to the start once sending is over (success replaces the form, error brings it back).
  useEffect(() => {
    if (!busy) setX(0);
  }, [busy]);

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (busy || disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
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

  return (
    <div
      ref={trackRef}
      className={`select-none overflow-hidden rounded-full ${flame ? 'sl-flame' : 'animate-glow'}`}
      style={{
        position: 'relative',
        height: KNOB + PAD * 2,
        border: flame ? '2px solid rgba(255,255,255,.9)' : '1px solid rgba(255,255,255,.95)',
        background: flame
          ? 'radial-gradient(120% 140% at 12% 0%,rgba(255,255,255,.45),rgba(255,255,255,0) 50%),linear-gradient(100deg,#ff5a00,#ff8a1f 45%,#ffb300)'
          : 'radial-gradient(120% 100% at 15% 0%,#ffffff 0%,transparent 55%),' +
            'radial-gradient(100% 100% at 90% 100%,rgba(190,215,255,.65),transparent 60%),' +
            'linear-gradient(135deg,#ffffff,#e9edf5 48%,#ffffff)',
        opacity: disabled ? 0.6 : 1,
      }}
    >
      <style>{CSS}</style>
      {/* soft dark trail behind the circle */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: x + KNOB + PAD * 2,
          borderRadius: 9999,
          background: flame
            ? 'linear-gradient(90deg,rgba(0,0,0,0),rgba(0,0,0,.22))'
            : 'linear-gradient(90deg,rgba(0,0,0,0),rgba(0,0,0,.14))',
          transition: drag ? 'none' : 'width .3s cubic-bezier(.34,1.56,.64,1)',
        }}
      />
      <span
        className={`pointer-events-none text-base font-black ${flame ? 'sl-shimmer' : 'text-ink'}`}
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
        {busy ? 'Sending...' : label}
        {!busy && (flame ? <span className="sl-chev" aria-hidden="true"><i>›</i><i>›</i><i>›</i></span> : <ArrowRight size={18} />)}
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
        className={`flex items-center justify-center rounded-full bg-black text-white shadow-lg outline-none focus-visible:ring-2 focus-visible:ring-flame-500 ${flame && !busy && !drag ? 'sl-ping' : ''}`}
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
          border: flame ? '2px solid #fff' : undefined,
        }}
      >
        {busy ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
      </button>
    </div>
  );
}
