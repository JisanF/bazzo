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
      className="fixed inset-0 z-[100] flex items-center justify-center bg-white"
      style={{ animation: 'orbIn .3s ease-out .12s both' }}
    >
      <style>{CSS}</style>
      <div
        className="relative h-44 w-44 rounded-full"
        style={{
          background: 'radial-gradient(circle at 50% 50%, #1b0a03 0%, #0d0502 70%)',
          boxShadow: '0 0 0 1px rgba(255,140,60,.28), 0 18px 50px -12px rgba(255,106,0,.45)',
          animation: 'orbBreathe 3.2s ease-in-out infinite',
        }}
      >
        {/* wide orange glow travelling around the rim */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            boxShadow: 'inset 0 -26px 34px -10px #ff5a00, inset 0 -6px 14px -2px #ffb066',
            animation: 'orbSpin 3.6s linear infinite',
          }}
        />
        {/* a second, softer light moving the other way */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            boxShadow: 'inset 12px 0 26px -12px #ffd9a8, inset 3px 0 8px -2px #fff1dc',
            animation: 'orbSpinBack 5.4s linear infinite',
          }}
        />
        {/* thin glass edge */}
        <div className="absolute inset-0 rounded-full" style={{ boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.16)' }} />
        <div className="absolute inset-0 flex items-center justify-center text-[15px] font-medium tracking-wide text-white">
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
