import { createElement, useEffect, useRef, type ReactNode } from 'react';

type Variant = 'auto' | 'up' | 'down' | 'left' | 'right' | 'pop' | 'zoom' | 'fade';

// 'auto' picks a different effect for each block so the page feels alive
const CYCLE = ['left', 'right', 'pop', 'zoom', 'up', 'right', 'left'] as const;
let seq = 0;

// One shared scroll listener and one shared observer for the whole site
let lastY = 0;
let scrollingUp = false;
let tracking = false;
function trackScroll() {
  if (tracking || typeof window === 'undefined') return;
  tracking = true;
  lastY = window.scrollY;
  window.addEventListener('scroll', () => {
    scrollingUp = window.scrollY < lastY;
    lastY = window.scrollY;
  }, { passive: true });
}

type Handler = { fn: (visible: boolean) => void; once: boolean };
const handlers = new WeakMap<Element, Handler>();
let io: IntersectionObserver | null = null;
function getObserver() {
  if (!io) {
    io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const h = handlers.get(entry.target);
        if (!h) continue;
        if (entry.isIntersecting) {
          h.fn(true);
          if (h.once) { io!.unobserve(entry.target); handlers.delete(entry.target); }
        } else if (!h.once) {
          h.fn(false);
        }
      }
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  }
  return io;
}

function useReveal<T extends HTMLElement>(once: boolean, auto: boolean) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    trackScroll();
    handlers.set(el, {
      once,
      fn: (visible) => {
        if (visible) {
          if (auto) el.classList.toggle('from-above', scrollingUp);
          requestAnimationFrame(() => el.classList.add('is-visible'));
        } else {
          el.classList.remove('is-visible');
        }
      },
    });
    const observer = getObserver();
    observer.observe(el);
    return () => { observer.unobserve(el); handlers.delete(el); };
  }, [once, auto]);
  return ref;
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** auto (varied) | up | down | left | right | pop | zoom | fade */
  variant?: Variant;
  /** false (default) = animates again every time it scrolls into view. true = only once */
  once?: boolean;
}

export function Reveal({ children, className = '', delay = 0, variant = 'auto', once = false }: RevealProps) {
  const picked = useRef<string>('');
  if (!picked.current) picked.current = variant === 'auto' ? CYCLE[seq++ % CYCLE.length] : (variant === 'up' || variant === 'zoom' ? 'pop' : variant);
  const ref = useReveal<HTMLDivElement>(once, picked.current === 'up');
  return (
    <div
      ref={ref}
      className={`reveal r-${picked.current} ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}

/** Headline where every word rises up out of a hidden line, one after another. */
export function RevealText({ children, as = 'h2', className = '', once = false }: { children: string; as?: 'h1' | 'h2' | 'h3' | 'p' | 'span'; className?: string; once?: boolean }) {
  const ref = useReveal<HTMLElement>(once, false);
  const words = children.split(' ');
  return createElement(
    as,
    { ref, className: `rt ${className}`, 'aria-label': children },
    words.map((w, i) => (
      <span key={i} aria-hidden="true">
        <span className="rt-m"><span className="rt-w" style={{ ['--i' as string]: i }}>{w}</span></span>{' '}
      </span>
    )),
  );
}
