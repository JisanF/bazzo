import { useEffect, useState } from 'react';
import { ShaderArt } from './ShaderArt';

// Weak phones (4 cores or less, or 4 GB RAM or less) get one still frame instead of a running shader.
const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { deviceMemory?: number }) : null;
const WEAK = !!nav && ((nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4);

// Site-wide flowing background in Bazzo orange. It rests while the page is scrolling,
// so scrolling never competes with the shader for the phone's graphics chip.
export function ShaderBackground() {
  const [scrolling, setScrolling] = useState(false);

  useEffect(() => {
    let timer = 0;
    let on = false;
    const onScroll = () => {
      if (!on) { on = true; setScrolling(true); }
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { on = false; setScrolling(false); }, 200);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); window.clearTimeout(timer); };
  }, []);

  return (
    <ShaderArt
      className="pointer-events-none fixed inset-0 -z-10"
      colors={{ base: '#fffcf8', accent: '#ff7a1a', ink: '#7a2e00' }}
      intensity={0.6}
      speed={0.8}
      scale={1.1}
      interactive={false}
      paused={WEAK || scrolling}
    />
  );
}
