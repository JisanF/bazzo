import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronLeft, Search } from 'lucide-react';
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
  const [q, setQ] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const s = q.trim();
    navigate(s ? `/shop?q=${encodeURIComponent(s)}` : '/shop');
  };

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
          The link may be out of date, or the page may have moved. Search for what you need, or try one of these.
        </p>
      </Reveal>

      <form onSubmit={submit} className="w-full max-w-md">
        <div className="flex h-12 items-center overflow-hidden rounded-full border-2 border-neutral-200 bg-white shadow-sm focus-within:border-flame-500">
          <Search size={18} className="ml-4 shrink-0 text-neutral-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products"
            className="min-w-0 flex-1 bg-transparent px-3 text-base outline-none"
          />
          <button type="submit" className="mr-1.5 rounded-full bg-gradient-flame px-5 py-2.5 text-xs font-bold text-white active:scale-95">
            Search
          </button>
        </div>
      </form>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
          className="flex items-center gap-1.5 rounded-full border-2 border-neutral-200 bg-white px-5 py-2.5 text-sm font-bold text-ink transition hover:border-flame-500 active:scale-95"
        >
          <ChevronLeft size={16} /> Go back
        </button>
        <Link to="/" className="rounded-full bg-gradient-flame px-6 py-3 text-sm font-bold text-white transition active:scale-95">
          Go to home
        </Link>
      </div>

      <div className="w-full text-left">
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-neutral-400">Popular pages</p>
        <ul className="divide-y divide-neutral-100 overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-sm">
          {LINKS.map((l) => (
            <li key={l.to}>
              <Link to={l.to} className="group flex items-center gap-3 px-4 py-3 transition hover:bg-orange-50">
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
