
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronLeft } from 'lucide-react';
import { Reveal } from '../components/Reveal';

const LINKS = [
  { to: '/shop', label: 'Shop', desc: 'Browse all products' },
  { to: '/track', label: 'Track Order', desc: 'Check your order with your phone number' },
  { to: '/faq', label: 'FAQ', desc: 'Delivery, payment and returns' },
  { to: '/contact', label: 'Contact Us', desc: 'We are happy to help' },
];

function Illustration() {
  return (
    <svg viewBox="0 0 160 96" width={220} height={132} fill="none" aria-hidden="true">
      <rect x="16" y="14" width="96" height="68" rx="10" fill="#f1f1ee" stroke="#8d9087" strokeWidth="2" />
      <path d="M16 30h96" stroke="#8d9087" strokeWidth="2" />
      <circle cx="28" cy="22" r="2.5" fill="#8d9087" />
      <circle cx="37" cy="22" r="2.5" fill="#8d9087" />
      <path d="M34 48h40M34 60h24" stroke="#8d9087" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 6" />
      <circle cx="112" cy="58" r="20" fill="#ff8a2a" />
      <circle cx="112" cy="58" r="20" stroke="#8d9087" strokeWidth="2" />
      <path d="M126 72l14 14" stroke="#8d9087" strokeWidth="4" strokeLinecap="round" />
      <path d="M106 52l12 12M118 52l-12 12" stroke="#1a1a1a" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-5 px-4 py-14 text-center">
      <Reveal variant="pop">
        <Illustration />
      </Reveal>

      <Reveal variant="pop" delay={60}>
        <div className="font-mono text-[72px] font-bold leading-none tracking-tighter text-neutral-400">
          404
        </div>
      </Reveal>

      <Reveal variant="fade" delay={80}>
        <h1 className="text-3xl font-black text-ink">We can’t find that page</h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-neutral-500">
          The link may be out of date, or the page may have moved.
          Try one of these popular pages instead.
        </p>
      </Reveal>

      <button
        type="button"
        onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
        className="flex items-center gap-1.5 rounded-full border-2 border-neutral-200 bg-white px-5 py-2.5 text-sm font-bold text-ink transition hover:border-flame-500 active:scale-95"
      >
        <ChevronLeft size={16} /> Go back
      </button>

      <div className="w-full text-left">
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-neutral-400">
          Popular pages
        </p>

        <ul className="divide-y divide-neutral-100 overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-sm">
          {LINKS.map((l) => (
            <li key={l.to}>
              <Link
                to={l.to}
                className="group flex items-center gap-3 px-4 py-3 transition hover:bg-orange-50"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-ink">{l.label}</span>
                  <span className="block text-xs text-neutral-500">{l.desc}</span>
                </span>
                <ArrowRight size={15} className="shrink-0 text-flame-500 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
