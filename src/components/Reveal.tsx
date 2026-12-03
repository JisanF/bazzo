import { useEffect, useRef, type ReactNode } from 'react';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/** Fades + slides content in the first time it scrolls into view, animating from the direction you scroll. */
export function Reveal({ children, className = '', delay = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let lastScrollY = window.scrollY;
    const onScroll = () => { lastScrollY = window.scrollY; };
    window.addEventListener('scroll', onScroll, { passive: true });

    const scrollYAtMount = window.scrollY;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            // scrolling up (towards the top) → element enters from above
            if (lastScrollY < scrollYAtMount || e.boundingClientRect.top < 0) {
              el.classList.add('from-above');
            }
            el.classList.add('is-visible');
            obs.unobserve(el);
            window.removeEventListener('scroll', onScroll);
          }
        });
      },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div ref={ref} className={`reveal ${className}`} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>
      {children}
    </div>
  );
}
