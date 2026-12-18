import { useEffect, useState, useCallback } from 'react';
import { useNavigate, Outlet, useLocation } from 'react-router-dom';
import { FUNCTIONS_URL, supabaseAnonKey } from '../../lib/supabase';
import { STORAGE_KEYS } from '../../lib/constants';
import {
  LayoutDashboard, Package, ShoppingCart, ImageIcon, Settings, Users, CircleUserRound,
  LogOut, Loader2, ChevronDown,
} from 'lucide-react';

export function useAdminApi() {
  const [token, setTokenState] = useState(() => localStorage.getItem(STORAGE_KEYS.adminToken) || '');

  const api = useCallback(async (action: string, options: RequestInit = {}, query = '') => {
    if (!FUNCTIONS_URL) {
      throw new Error('The Supabase connection is unavailable.');
    }

    let res: Response;
    try {
      res = await fetch(`${FUNCTIONS_URL}/admin-api?action=${action}${query}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          apikey: supabaseAnonKey,
          Authorization: `Bearer ${token}`,
          ...(options.headers || {}),
        },
      });
    } catch {
      throw new Error('The Supabase admin service is unavailable right now. The site is deployed, but the login service is not responding.');
    }

    const data = await res.json().catch(() => ({}));
    if (res.status === 401) {
      logout();
      throw new Error('Session expired. Please sign in again.');
    }
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  }, [token]);

  const logout = () => {
    localStorage.removeItem(STORAGE_KEYS.adminToken);
    localStorage.removeItem(STORAGE_KEYS.adminEmail);
    setTokenState('');
    window.location.href = '/admin';
  };

  return { api, token, logout };
}

const NAV = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/banners', label: 'Banners', icon: ImageIcon },
  { to: '/admin/visitors', label: 'Visitors', icon: Users },
  { to: '/admin/customers', label: 'Customers', icon: CircleUserRound },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAdminApi();
  const email = localStorage.getItem(STORAGE_KEYS.adminEmail) || '';
  const [mobileNav, setMobileNav] = useState(false);
  const current = NAV.find((n) => location.pathname.startsWith(n.to));

  return (
    <div className="flex min-h-screen bg-orange-50/40">
      <aside className="fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-orange-100 bg-white text-ink max-lg:hidden">
        <div className="flex items-center gap-3 px-6 py-6">
          <img src="/BAZZO.png" alt="Bazzo" className="h-10 w-28 rounded-lg object-contain object-center" />
          <span className="text-sm font-bold text-flame-600">admin</span>
        </div>
        <nav className="mt-4 flex-1 space-y-1 px-3">
          {NAV.map((n) => (
            <button
              key={n.to}
              onClick={() => navigate(n.to)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                location.pathname.startsWith(n.to) ? 'bg-gradient-flame text-white shadow-lg shadow-orange-200' : 'text-neutral-500 hover:bg-flame-50 hover:text-flame-700'
              }`}
            >
              <n.icon size={18} /> {n.label}
            </button>
          ))}
        </nav>
        <div className="border-t border-orange-100 p-4">
          <p className="truncate px-2 text-xs text-neutral-500">{email}</p>
          <button onClick={logout} className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold text-neutral-500 transition hover:bg-flame-50 hover:text-flame-700">
            <LogOut size={18} /> Sign out
          </button>
        </div>
      </aside>

      <main className="page-enter min-w-0 flex-1 lg:pl-60">
        <div className="relative flex items-center gap-2 border-b border-orange-100 bg-white px-3 py-3 text-ink lg:hidden">
          <button
            onClick={() => setMobileNav((v) => !v)}
            className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-xl border-2 border-orange-100 bg-orange-50/50 px-3 py-2 text-sm font-bold text-ink"
            aria-expanded={mobileNav}
            aria-label="Admin menu"
          >
            <span className="flex min-w-0 items-center gap-2">
              {current && <current.icon size={16} className="shrink-0 text-flame-600" />}
              <span className="truncate">{current?.label ?? 'Dashboard'}</span>
            </span>
            <ChevronDown size={16} className={`shrink-0 transition-transform duration-300 ${mobileNav ? 'rotate-180' : ''}`} />
          </button>
          <button onClick={logout} className="shrink-0 rounded-xl bg-flame-50 p-2.5 text-flame-700" aria-label="sign out"><LogOut size={16} /></button>
          {mobileNav && (
            <div className="absolute inset-x-3 top-full z-30 mt-1 space-y-1 rounded-2xl border border-orange-100 bg-white p-2 shadow-xl">
              {NAV.map((n) => (
                <button
                  key={n.to}
                  onClick={() => { setMobileNav(false); navigate(n.to); }}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    location.pathname.startsWith(n.to) ? 'bg-flame-50 text-flame-700' : 'text-neutral-600 hover:bg-orange-50'
                  }`}
                >
                  <n.icon size={16} /> {n.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="admin-content min-w-0 p-3 sm:p-5 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export function AdminLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50">
      <Loader2 size={36} className="animate-spin text-flame-600" />
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-black text-ink">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-neutral-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function AdminError({ message }: { message: string }) {
  return <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{message}</p>;
}

export function useAdminData<T>(fetcher: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(() => {
    setLoading(true);
    setError('');
    fetcher()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => { reload(); }, [reload]);

  return { data, loading, error, reload, setData };
}
