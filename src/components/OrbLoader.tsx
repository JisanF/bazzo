import { createPortal } from 'react-dom';

// Full-screen loader: a glass orb with rotating violet and white rim lighting.
const WORD = 'Loading...';

const CSS = `
@keyframes orbIn {
  from { opacity: 0 }
  to { opacity: 1 }
}

@keyframes orbSpin {
  to { transform: rotate(360deg) }
}

@keyframes orbSpinBack {
  to { transform: rotate(-360deg) }
}

@keyframes orbLetter {
  0%, 100% {
    opacity: .35;
    transform: translateY(0) scale(1);
    text-shadow: 0 0 0 rgba(255,255,255,0);
  }
  50% {
    opacity: 1;
    transform: translateY(-2px) scale(1.34);
    text-shadow:
      0 0 14px rgba(255,255,255,.95),
      0 0 30px rgba(159,115,255,.85);
  }
}

@keyframes orbTextGlow {
  0%, 100% {
    transform: scale(1);
    filter: brightness(1);
  }
  50% {
    transform: scale(1.16);
    filter: brightness(1.35);
  }
}

@keyframes orbBreathe {
  0%, 100% { transform: scale(1) }
  50% { transform: scale(1.04) }
}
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
          background:
            'radial-gradient(circle at 50% 50%, #0a0614 0%, #04020a 75%)',
          boxShadow: '0 22px 60px -14px rgba(109,40,217,.55)',
          animation: 'orbBreathe 3.2s ease-in-out infinite',
        }}
      >
        {/* Rotating violet-to-white rim glow */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            boxShadow:
              'inset 0 -56px 64px -18px #ff2c2c, inset 0 -22px 30px -8px #9f73ff, inset 0 -7px 12px -2px #e9d5ff, inset 0 -2px 5px 0 #ffffff',
            animation: 'orbSpin 4.8s linear infinite',
          }}
        />

        {/* Opposite-side rotating white glass reflection */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            boxShadow:
              'inset 22px 0 36px -16px #ffffff, inset 6px 0 12px -3px #ffffff',
            animation: 'orbSpinBack 7.2s linear infinite',
          }}
        />

        {/* Thin glass edge */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            boxShadow: 'inset 0 0 0 1px rgba(255,69,0,.2)',
          }}
        />

        {/* Animated loading text */}
        <div
          className="absolute inset-0 flex items-center justify-center text-base font-light tracking-wide text-white"
          style={{
            animation: 'orbTextGlow 4.8s ease-in-out infinite',
          }}
        >
          {WORD.split('').map((ch, i) => (
            <span
              key={i}
              className="inline-block"
              style={{
                animation: 'orbLetter 2s ease-in-out infinite',
                animationDelay: `${i * 0.12}s`,
                transformOrigin: 'center',
                willChange: 'transform, opacity',
              }}
            >
              {ch}
            </span>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
}

export default OrbLoader;
