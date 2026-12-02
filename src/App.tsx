import { Component, useEffect, useState, type ErrorInfo, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { supabaseConfigError } from './lib/supabase';
import { VisitorTracker } from './components/VisitorTracker';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { WishlistPage } from './pages/WishlistPage';
import { AboutPage, ContactPage, FaqPage, PrivacyPage } from './pages/InfoPages';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminBannersPage } from './pages/admin/AdminBannersPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminVisitorsPage } from './pages/admin/AdminVisitorsPage';
import { STORAGE_KEYS } from './lib/constants';

function RuntimeError() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-5 py-10">
      <section className="w-full max-w-lg rounded-3xl bg-white p-7 text-center shadow-xl sm:p-10">
        <img src="/BAZZO.png" alt="Bazzo" className="mx-auto h-14 w-44 object-contain object-center" />
        <h1 className="mt-7 text-2xl font-black text-ink">Bazzo is taking a quick refresh</h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-500">
          The store could not finish loading. Please refresh this page. If the problem continues,
          check that the Netlify deployment has the two Supabase environment variables enabled.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-6 rounded-full bg-gradient-flame px-7 py-3 text-sm font-bold text-white"
        >
          Refresh Store
        </button>
      </section>
    </main>
  );
}

class AppErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Bazzo failed to render', error, info);
  }

  render() {
    return this.state.hasError ? <RuntimeError /> : this.props.children;
  }
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function StorefrontLayout() {
  return (
    <>
      <Header />
      <main className="page-enter min-h-[60vh]">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/track" element={<TrackOrderPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <FloatingWhatsApp />
    </>
  );
}

function AdminRoutes() {
  const [authed, setAuthed] = useState<boolean | null>(() =>
    !!localStorage.getItem(STORAGE_KEYS.adminToken)
  );

  useEffect(() => {
    // settle initial state after storage read (avoids hydration flicker)
    setAuthed(!!localStorage.getItem(STORAGE_KEYS.adminToken));
  }, []);

  if (authed === null) return null;

  return (
    <Routes>
      <Route
        path="/admin"
        element={authed ? <Navigate to="/admin/dashboard" replace /> : <AdminLoginPage onLogin={() => setAuthed(true)} />}
      />
      <Route element={authed ? <AdminLayout /> : <Navigate to="/admin" replace />}>
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
        <Route path="/admin/products" element={<AdminProductsPage />} />
        <Route path="/admin/orders" element={<AdminOrdersPage />} />
        <Route path="/admin/banners" element={<AdminBannersPage />} />
        <Route path="/admin/visitors" element={<AdminVisitorsPage />} />
        <Route path="/admin/settings" element={<AdminSettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}

function Shell() {
  const isAdmin = window.location.pathname.startsWith('/admin');
  return (
    <>
      <ScrollToTop />
      <VisitorTracker />
      {isAdmin ? <AdminRoutes /> : <StorefrontLayout />}
    </>
  );
}

function ConfigurationError() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-5 py-10">
      <section className="w-full max-w-lg rounded-3xl bg-white p-7 shadow-xl sm:p-10">
        <img src="/BAZZO.png" alt="Bazzo" className="mx-auto h-14 w-44 object-contain object-center" />
        <div className="mt-7 rounded-2xl bg-red-50 p-5 text-red-800">
          <h1 className="text-xl font-black">The store needs two deployment settings</h1>
          <p className="mt-2 text-sm leading-relaxed">
            Netlify has not provided the Supabase connection details to this deployment yet.
          </p>
        </div>
        <div className="mt-6 space-y-3 text-sm text-neutral-600">
          <p>In Netlify, open Site configuration → Environment variables and add these exact names:</p>
          <div className="rounded-xl bg-flame-50 p-4 font-mono text-xs font-bold text-flame-800">
            <p>VITE_SUPABASE_URL</p>
            <p className="mt-2">VITE_SUPABASE_ANON_KEY</p>
          </div>
          <p>Enable them for the published site, save, then redeploy the project.</p>
        </div>
      </section>
    </main>
  );
}

export default function App() {
  if (supabaseConfigError) return <ConfigurationError />;

  return (
    <AppErrorBoundary>
      <StoreProvider>
        <BrowserRouter>
          <Shell />
        </BrowserRouter>
      </StoreProvider>
    </AppErrorBoundary>
  );
}
