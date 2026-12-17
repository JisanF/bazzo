import { createPortal } from 'react-dom';

// Full-screen white loader: a glass orb whose rim light travels around it,
// with the word "Loading" breathing letter by letter. Pure CSS, very light.
const WORD = 'Loading...';

const CSS = `
@keyframes orbIn { from { opacity: 0 } to { opacity: 1 } }
@keyframes orbSpin { to { transform: rotate(360deg) } }
@keyframes orbSpinBack { to { transform: rotate(-360deg) } }
@keyframes orbLetter { 0%, 100% { opacity: .35 } 50% { opacity: 1 } }
@keyframes orbBreathe { 0%, 100% { transform: scale(1) } 50% { transform: scale(1.04) } }
`;

export function OrbLoader() {
  return createPortal(
    <div
      role="status"
      aria-label="Loading"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70"
      style={{ animation: 'orbIn .3s ease-out .12s both' }}
    >
      <style>{CSS}</style>
      <div
        className="relative h-40 w-40 rounded-full"
        style={{
          background: 'radial-gradient(circle at 50% 50%, #0a0614 0%, #04020a 75%)',
          boxShadow: '0 22px 60px -14px rgba(109,40,217,.55)',
          animation: 'orbBreathe 3.2s ease-in-out infinite',
        }}
      >
        {/* big violet glow that travels around the orb */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            boxShadow:
              'inset 0 -56px 64px -18px #5b21ff, inset 0 -22px 30px -8px #9f73ff, inset 0 -7px 12px -2px #e9d5ff, inset 0 -2px 5px 0 #ffe0f4',
            animation: 'orbSpin 4.8s linear infinite',
          }}
        />
        {/* pink light on the opposite side, turning at its own pace */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            boxShadow: 'inset 22px 0 36px -16px #ff7fc0, inset 6px 0 12px -3px #ffc2e4',
            animation: 'orbSpinBack 7.2s linear infinite',
          }}
        />
        {/* thin glass edge */}
        <div className="absolute inset-0 rounded-full" style={{ boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.14)' }} />
        <div className="absolute inset-0 flex items-center justify-center text-base font-light tracking-wide text-white">
          {WORD.split('').map((ch, i) => (
            <span key={i} style={{ animation: 'orbLetter 1.8s ease-in-out infinite', animationDelay: `${i * 0.12}s` }}>
              {ch}
            </span>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
}
