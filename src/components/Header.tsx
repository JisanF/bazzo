import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { Search, ShoppingCart, Heart, PackageSearch, CircleUserRound, LogOut, Package, Loader2 } from 'lucide-react';

export function Header() {
  const { tr, cartCount, wishlist, account, signInWithGoogle, signOut } = useStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const [hidden, setHidden] = useState(false); // phone only: slides away while scrolling down, back on scroll up

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = Math.max(0, window.scrollY);
        const delta = y - lastY;
        const el = document.activeElement as HTMLElement | null;
        const typing = !!el && el.tagName === 'INPUT' && (headerRef.current?.contains(el) ?? false); // only a focused search box keeps it open (a tapped link/button keeps focus too, which used to block hiding)
        if (y < 80 || typing) setHidden(false);
        else if (delta > 8) { setHidden(true); setMenuOpen(false); }
        else if (delta < -8) setHidden(false);
        if (Math.abs(delta) > 8 || y < 80) lastY = y;
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/shop?q=${encodeURIComponent(query)}`);
  };

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [menuOpen]);

  const handleSignIn = async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
      setMenuOpen(false);
    } catch {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    setMenuOpen(false);
    navigate('/');
  };

  const profileMenu = (
    <div className="absolute right-0 top-full z-50 mt-2 w-60 origin-top-right animate-[menuPop_.18s_ease-out] overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-2xl">
      {account ? (
        <>
          <div className="flex items-center gap-3 border-b border-neutral-100 p-4">
            {account.avatarUrl ? (
              <img src={account.avatarUrl} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-flame-50 text-flame-600">
                <CircleUserRound size={22} />
              </span>
            )}
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold text-ink">{account.name}</span>
              <span className="block truncate text-xs text-neutral-400">{account.email}</span>
            </span>
          </div>
          <Link
            to="/orders"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-2.5 px-4 py-3 text-sm font-semibold text-neutral-700 transition duration-150 hover:bg-flame-50 hover:text-flame-700 active:scale-[.97] active:bg-flame-100"
          >
            <Package size={17} /> My Orders
          </Link>
          <button
            onClick={handleSignOut}
            className="flex w-full items-center gap-2.5 px-4 py-3 text-sm font-semibold text-neutral-700 transition duration-150 hover:bg-red-50 hover:text-red-600 active:scale-[.97] active:bg-red-100"
          >
            <LogOut size={17} /> Sign Out
          </button>
        </>
      ) : (
        <>
          <p className="border-b border-neutral-100 px-4 py-3 text-xs leading-relaxed text-neutral-500">
            Sign in to keep an order history across your visits.
          </p>
          <button
            onClick={handleSignIn}
            disabled={signingIn}
            className="flex w-full items-center gap-3 px-4 py-3.5 text-sm font-bold text-[#5B21FF] transition duration-150 hover:bg-flame-50 active:scale-[.97] active:bg-flame-100 disabled:opacity-60"
          >
            {signingIn ? (
              <Loader2 size={18} className="animate-spin text-neutral-400" />
            ) : (
              <GoogleMark />
            )}
            {signingIn ? 'Opening Google...' : 'Sign in with Google'}
          </button>
        </>
      )}
    </div>
  );

  return (
    <header ref={headerRef} className={`sticky top-0 z-50 transition-transform duration-300 ease-out ${hidden ? 'max-md:-translate-y-full' : ''} border-b border-orange-100/80 bg-white/65 shadow-[0_8px_30px_rgba(255,106,0,0.08)] backdrop-blur-2xl backdrop-saturate-150 supports-[backdrop-filter]:bg-white/60`}>
      <div className="relative mx-auto flex max-w-8xl items-center gap-3 px-3 py-2.5 sm:gap-5 sm:px-4 sm:py-3">
        <Link to="/" className="shrink-0 transition-transform duration-300 hover:scale-105">
          <TextLogo />
        </Link>

        <form onSubmit={submitSearch} className="hidden w-full min-w-0 max-w-2xl flex-1 items-center md:flex">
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
        <div className="ml-auto flex items-center gap-0.5 sm:gap-4">
          <div className="relative mr-1 sm:mr-0" ref={menuRef}>
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2 rounded-full border-[1.5px] border-black bg-white/30 p-0.5 pr-3.5 text-xs font-bold text-[#ff2c2c] shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)] transition duration-150 hover:bg-[#ffe4d0] active:scale-95 active:bg-[#ffd2b0]"
              aria-label="Account"
              aria-expanded={menuOpen}
            >
              {account?.avatarUrl ? (
                <img src={account.avatarUrl} alt="" className="h-5 w-5 shrink-0 rounded-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <CircleUserRound size={16} strokeWidth={1.6} className="shrink-0 text-[#000]" />
              )}
              <span className="max-w-[4.5rem] truncate">
                {account ? account.name.split(' ')[0] : 'Profile'}
              </span>
            </button>
            {menuOpen && profileMenu}
          </div>
          <Link
            to="/track"
            className="animate-glow order-first hidden shrink-0 items-center gap-1.5 rounded-full border-2 border-flame-500 bg-white px-4 py-2 text-xs font-bold text-flame-600 transition hover:bg-flame-50 sm:flex"
          >
            <PackageSearch size={14} />
            {tr('trackOrder')}
          </Link>
          <Link to="/wishlist" className="relative rounded-full p-2.5 sm:-mx-2 sm:p-2 transition hover:bg-[#ffe4d0] hover:text-[#c2410c] active:scale-90 active:bg-[#ffd2b0]" aria-label="wishlist">
            <Heart size={22} className={wishlist.length ? 'text-flame-600' : ''} />
            {wishlist.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-flame-600 text-[10px] font-bold text-white">
                {wishlist.length}
              </span>
            )}
          </Link>
          <Link to="/cart" className="relative rounded-full p-2.5 sm:-mx-2 sm:p-2 transition hover:bg-[#ffe4d0] hover:text-[#c2410c] active:scale-90 active:bg-[#ffd2b0]" aria-label="cart">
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
      <div className="flex items-center gap-2 border-t border-neutral-100 px-3 pb-3 pt-2 md:hidden">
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
          className="animate-glow flex h-11 shrink-0 items-center gap-1.5 rounded-full border-2 border-flame-500 bg-white/80 px-3 text-xs font-bold text-flame-600 transition hover:bg-flame-50"
        >
          <PackageSearch size={15} />
          <span>Track</span>
        </Link>
      </div>
    </header>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.7-4.9H1.3v3.1C3.3 21.4 7.3 24 12 24Z" />
      <path fill="#FBBC05" d="M5.3 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.6.4-2.4v-3H1.3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l4-3Z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8L20 3.1C18 1.2 15.2 0 12 0 7.3 0 3.3 2.6 1.3 6.6l4 3.1c1-2.9 3.6-4.9 6.7-4.9Z" />
    </svg>
  );
}

export function TextLogo() {
  return <img src="/BAZZO.png" alt="Bazzo — go to homepage" className="-translate-y-1 h-10 w-32 object-contain object-left sm:h-12 sm:w-auto" />;
}
