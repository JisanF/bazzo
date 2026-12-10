import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { CATEGORIES } from '../lib/types';
import { Search, ShoppingCart, Heart, Globe, PackageSearch } from 'lucide-react';

export function Header() {
  const { lang, setLang, tr, cat, cartCount, wishlist } = useStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  // Phone only: hide the search + track bar while scrolling, show it again when scrolling pauses
  const [barHidden, setBarHidden] = useState(false);
  const barFocused = useRef(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const moved = Math.abs(y - lastY) > 3;
      lastY = y;
      if (y < 40) { setBarHidden(false); return; }
      if (!moved || barFocused.current) return;
      setBarHidden(true);
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => setBarHidden(false), 250);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); if (timer) clearTimeout(timer); };
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/shop?q=${encodeURIComponent(query)}`);
  };

  const navLinks = [
    { to: '/', label: tr('home') },
    { to: '/shop', label: tr('shop') },
    { to: '/about', label: tr('about') },
    { to: '/contact', label: tr('contact') },
  ];

  return (
    <>
    <header className="sticky top-0 z-50 border-b border-orange-100/80 bg-white/75 shadow-[0_8px_30px_rgba(255,106,0,0.08)] backdrop-blur-2xl backdrop-saturate-150 supports-[backdrop-filter]:bg-white/60">
      <div className="relative mx-auto flex max-w-8xl items-center gap-3 px-3 py-2.5 sm:gap-5 sm:px-4 sm:py-3">
        <Link to="/" className="shrink-0 transition-transform duration-300 hover:scale-105">
          <TextLogo />
        </Link>

        <form onSubmit={submitSearch} className="hidden w-full max-w-md items-center md:flex">
          <div className="group flex h-12 w-full items-center overflow-hidden rounded-full border-2 border-neutral-200 bg-white shadow-sm transition-all duration-300 focus-within:border-flame-500 focus-within:shadow-lg focus-within:shadow-orange-100">
            <Search size={18} className="ml-4 shrink-0 text-neutral-400 transition-colors group-focus-within:text-flame-600" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tr('searchPlaceholder')}
              className="header-field min-w-0 flex-1 bg-transparent px-3 text-base outline-none"
            />
            <button type="submit" className="mr-1.5 rounded-full bg-gradient-flame px-5 py-2.5 text-xs font-bold text-white transition hover:scale-105 active:scale-95" aria-label="search">
              Search
            </button>
          </div>
        </form>

        <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
          <button
            onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
            className="flex items-center gap-1.5 rounded-full bg-flame-50 px-3 py-2 text-xs font-bold text-flame-700 transition hover:bg-flame-100"
            aria-label="Change language"
          >
            <Globe size={15} />
            {lang === 'en' ? 'বাংলা' : 'English'}
          </button>
          <Link
            to="/track"
            className="animate-glow mr-1 hidden shrink-0 items-center gap-1.5 rounded-full border-2 border-flame-500 bg-white px-4 py-2 text-xs font-bold text-flame-600 transition hover:bg-flame-50 sm:flex"
          >
            <PackageSearch size={15} />
            {tr('trackOrder')}
          </Link>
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

      {/* mobile search and tracking controls */}
      <div
        onFocus={() => { barFocused.current = true; }}
        onBlur={() => { barFocused.current = false; }}
        className={`absolute left-0 right-0 top-full flex items-center gap-2 border-b border-orange-100 bg-white/95 px-3 pb-3 pt-2 shadow-md transition-all duration-200 md:hidden ${barHidden ? 'pointer-events-none -translate-y-full opacity-0' : 'translate-y-0 opacity-100'}`}
      >
        <form onSubmit={submitSearch} className="min-w-0 flex-1">
        <div className="group flex h-11 w-full min-w-0 items-center overflow-hidden rounded-full border-2 border-neutral-200 bg-white shadow-sm transition-all duration-300 focus-within:border-flame-500 focus-within:shadow-md focus-within:shadow-orange-100">
          <Search size={17} className="ml-4 shrink-0 text-neutral-400 transition-colors group-focus-within:text-flame-600" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tr('searchPlaceholder')}
            className="header-field min-w-0 flex-1 bg-transparent px-3 text-base outline-none"
          />
          <button type="submit" className="mr-1 rounded-full bg-gradient-flame px-4 py-2 text-xs font-bold text-white active:scale-95" aria-label="search">
            Go
          </button>
        </div>
        </form>
        <Link
          to="/track"
          className="animate-glow flex h-11 shrink-0 items-center gap-1.5 rounded-full border-2 border-flame-500 bg-white px-3 text-xs font-bold text-flame-600 transition hover:bg-flame-50"
        >
          <PackageSearch size={15} />
          <span>Track</span>
        </Link>
      </div>

      <nav className="hidden border-t border-neutral-100 lg:block">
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


    </header>
    {/* keeps room for the phone search bar at the top of the page */}
    <div className="h-[65px] md:hidden" aria-hidden="true" />
    </>
  );
}

export function TextLogo() {
  return <img src="/BAZZO.png" alt="Bazzo — go to homepage" className="h-10 w-32 object-contain object-left sm:h-12 sm:w-40" />;
}
