import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { CATEGORIES } from '../lib/types';
import { Search, ShoppingCart, Heart, Menu, X, Phone, Globe } from 'lucide-react';

export function Header() {
  const { lang, setLang, tr, cat, cartCount, wishlist } = useStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/shop?q=${encodeURIComponent(query)}`);
    setMobileOpen(false);
  };

  const navLinks = [
    { to: '/', label: tr('home') },
    { to: '/shop', label: tr('shop') },
    { to: '/about', label: tr('about') },
    { to: '/contact', label: tr('contact') },
    { to: '/track', label: tr('trackOrder') },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-orange-100 bg-white/95 backdrop-blur">
      <div className="bg-gradient-flame text-white text-xs"
        <div className="mx-auto flex max-w-8xl items-center justify-between px-4 py-2">
          <a href="tel:+8801344224546" className="flex items-center gap-2 font-medium min-w-0">
            <Phone size={12} className="shrink-0 text-flame-400" />
            <span className="truncate">
              {lang === 'bn' ? 'অর্ডারের জন্য কল: +৮৮০১৩৪৪২২৪৫৪৬' : 'Call to order: +8801344224546'}
            </span>
          </a>
          <button
            onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
            className="flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-semibold transition hover:bg-flame-600"
          >
            <Globe size={12} />
            {lang === 'en' ? 'বাংলা' : 'English'}
          </button>
        </div>
      </div>

      <div className="relative mx-auto flex max-w-8xl items-center gap-2 px-3 py-2.5 sm:gap-4 sm:px-4 sm:py-3">
        <button className="-ml-1 p-2 active:scale-90 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="menu">
          <Menu size={26} />
        </button>

        <form onSubmit={submitSearch} className="hidden w-full max-w-md items-center md:flex">
          <div className="group flex h-12 w-full items-center overflow-hidden rounded-full border-2 border-neutral-200 bg-white shadow-sm transition-all duration-300 focus-within:border-flame-500 focus-within:shadow-lg focus-within:shadow-orange-100">
            <Search size={18} className="ml-4 shrink-0 text-neutral-400 transition-colors group-focus-within:text-flame-600" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tr('searchPlaceholder')}
              className="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none"
            />
            <button type="submit" className="mr-1.5 rounded-full bg-gradient-flame px-5 py-2.5 text-xs font-bold text-white transition hover:scale-105 active:scale-95" aria-label="search">
              Search
            </button>
          </div>
        </form>

        <Link to="/" className="absolute left-1/2 -translate-x-1/2 shrink-0 transition-transform duration-300 hover:scale-105">
          <TextLogo />
        </Link>

        <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
          <Link to="/wishlist" className="relative rounded-full p-2.5 active:scale-90 hover:bg-neutral-100" aria-label="wishlist">
            <Heart size={22} className={wishlist.length ? 'text-flame-600' : ''} />
            {wishlist.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-flame-600 text-[10px] font-bold text-white">
                {wishlist.length}
              </span>
            )}
          </Link>
          <Link to="/cart" className="relative rounded-full p-2.5 active:scale-90 hover:bg-neutral-100" aria-label="cart">
            <ShoppingCart size={22} />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-flame-600 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* mobile search bar */}
      <form onSubmit={submitSearch} className="border-t border-neutral-100 px-3 pb-3 pt-2 md:hidden">
        <div className="group flex h-11 w-full items-center overflow-hidden rounded-full border-2 border-neutral-200 bg-white shadow-sm transition-all duration-300 focus-within:border-flame-500 focus-within:shadow-md focus-within:shadow-orange-100">
          <Search size={17} className="ml-4 shrink-0 text-neutral-400 transition-colors group-focus-within:text-flame-600" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tr('searchPlaceholder')}
            className="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none"
          />
          <button type="submit" className="mr-1 rounded-full bg-gradient-flame px-4 py-2 text-xs font-bold text-white active:scale-95" aria-label="search">
            Go
          </button>
        </div>
      </form>

      <nav className="hidden lg:block border-t border-neutral-100">
        <div className="mx-auto flex max-w-8xl items-center gap-1 px-4">
          {navLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="px-4 py-2.5 text-sm font-semibold text-neutral-700 transition-colors hover:text-flame-600"
            >
              {l.label}
            </Link>
          ))}
          <span className="mx-2 h-4 w-px bg-neutral-200" />
          {CATEGORIES.slice(0, 6).map((c) => (
            <Link
              key={c}
              to={`/shop?category=${encodeURIComponent(c)}`}
              className="px-3 py-2.5 text-sm text-neutral-500 transition-colors hover:text-flame-600"
            >
              {cat(c)}
            </Link>
          ))}
        </div>
      </nav>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 lg:hidden" onClick={() => setMobileOpen(false)}>
          <div className="h-full w-[85%] max-w-xs overflow-y-auto bg-white p-6 shadow-xl animate-[slideIn_.25s_ease]" onClick={(e) => e.stopPropagation()}>
            <div className="mb-6 flex items-center justify-between">
              <TextLogo />
              <button onClick={() => setMobileOpen(false)} aria-label="close"><X size={22} /></button>
            </div>
            <form onSubmit={submitSearch} className="mb-6 flex items-center overflow-hidden rounded-full border-2 border-neutral-200">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={tr('searchPlaceholder')}
                className="flex-1 px-4 py-2 text-sm outline-none"
              />
              <button type="submit" className="bg-flame-600 px-4 py-2 text-white" aria-label="search"><Search size={16} /></button>
            </form>
            <nav className="flex flex-col gap-1">
              {navLinks.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-semibold text-neutral-800 hover:bg-flame-50"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
            <div className="mt-4 border-t pt-4">
              <p className="mb-2 px-3 text-xs font-bold uppercase tracking-wider text-neutral-400">
                {lang === 'bn' ? 'ক্যাটাগরি' : 'Categories'}
              </p>
              <div className="grid grid-cols-2 gap-1">
                {CATEGORIES.map((c) => (
                  <Link
                    key={c}
                    to={`/shop?category=${encodeURIComponent(c)}`}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 text-sm text-neutral-600 hover:bg-flame-50"
                  >
                    {cat(c)}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export function TextLogo({ size = 'text-2xl' }: { size?: string }) {
  const { settings } = useStore();
  if (settings.logo_url) {
    return <img src={settings.logo_url} alt="Bazzo" className="h-11 w-36 object-contain object-center sm:h-12 sm:w-40" />;
  }
  return (
    <span className={`${size} font-black tracking-tight leading-none select-none`}>
      <span className="text-ink">BA</span>
      <span className="text-gradient-flame">ZZ</span>
      <span className="relative inline-block text-ink">
        O
        <svg className="absolute -top-1.5 left-1/2 -translate-x-1/2" width="16" height="8" viewBox="0 0 20 10">
          <path d="M2 8 Q10 -2 18 8" stroke="#FF6A00" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
      </span>
    </span>
  );
}
