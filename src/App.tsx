import { Component, lazy, Suspense, useEffect, useLayoutEffect, useState, type ErrorInfo, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { StoreProvider, useStore } from './context/StoreContext';
import { supabaseConfigError } from './lib/supabase';
import { VisitorTracker } from './components/VisitorTracker';
import { Header } from './components/Header';
import { ShaderBackground } from './components/ShaderBackground';
import { Footer } from './components/Footer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { FreeShippingBar } from './components/TrustBadges';
const HomePage = lazy(() => import('./pages/HomePage').then(({ HomePage: page }) => ({ default: page })));
const ShopPage = lazy(() => import('./pages/ShopPage').then(({ ShopPage: page }) => ({ default: page })));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage').then(({ ProductDetailPage: page }) => ({ default: page })));
const CartPage = lazy(() => import('./pages/CartPage').then(({ CartPage: page }) => ({ default: page })));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage').then(({ CheckoutPage: page }) => ({ default: page })));
const TrackOrderPage = lazy(() => import('./pages/TrackOrderPage').then(({ TrackOrderPage: page }) => ({ default: page })));
const WishlistPage = lazy(() => import('./pages/WishlistPage').then(({ WishlistPage: page }) => ({ default: page })));
const OrderHistoryPage = lazy(() => import('./pages/OrderHistoryPage'));
const AboutPage = lazy(() => import('./pages/InfoPages').then(({ AboutPage: page }) => ({ default: page })));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const FaqPage = lazy(() => import('./pages/InfoPages').then(({ FaqPage: page }) => ({ default: page })));
const PrivacyPage = lazy(() => import('./pages/InfoPages').then(({ PrivacyPage: page }) => ({ default: page })));
const RefundPolicyPage = lazy(() => import('./pages/PolicyPages').then(({ RefundPolicyPage: page }) => ({ default: page })));
const TermsPage = lazy(() => import('./pages/PolicyPages').then(({ TermsPage: page }) => ({ default: page })));
const SourcingPage = lazy(() => import('./pages/PolicyPages').then(({ SourcingPage: page }) => ({ default: page })));
const MarketingPage = lazy(() => import('./pages/PolicyPages').then(({ MarketingPage: page }) => ({ default: page })));
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage').then(({ AdminLoginPage: page }) => ({ default: page })));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout').then(({ AdminLayout: page }) => ({ default: page })));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage').then(({ AdminDashboardPage: page }) => ({ default: page })));
const AdminProductsPage = lazy(() => import('./pages/admin/AdminProductsPage').then(({ AdminProductsPage: page }) => ({ default: page })));
const AdminOrdersPage = lazy(() => import('./pages/admin/AdminOrdersPage').then(({ AdminOrdersPage: page }) => ({ default: page })));
const AdminBannersPage = lazy(() => import('./pages/admin/AdminBannersPage').then(({ AdminBannersPage: page }) => ({ default: page })));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage').then(({ AdminSettingsPage: page }) => ({ default: page })));
const AdminVisitorsPage = lazy(() => import('./pages/admin/AdminVisitorsPage').then(({ AdminVisitorsPage: page }) => ({ default: page })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
import { STORAGE_KEYS } from './lib/constants';
import { Wrench } from 'lucide-react';
setTimeout(() => { void import('./pages/ProductDetailPage'); void import('./pages/CheckoutPage'); }, 2000);

function ScrollToTop() {
  const { pathname } = useLocation();
  useLayoutEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); }, [pathname]);
  return null;
}

function RuntimeError() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-5 py-10">
      <section className="w-full max-w-lg rounded-3xl bg-white p-7 text-center shadow-xl sm:p-10">
        <img src="/BAZZO.png" alt="Bazzo" className="mx-auto h-14 w-44 object-contain object-center" />
        <h1 className="mt-7 text-2xl font-black text-ink">Website taking a quick refresh</h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-500">
          The store could not finish loading. Please refresh this page. If the problem continues,
          message 💬 in{" "}
<a
  href="https://wa.me/jisanw"
  target="_blank"
  rel="noopener noreferrer"
  className="font-semibold text-green-600 underline underline-offset-2 hover:text-green-700"
>
  WhatsApp
</a>{" "}
💔.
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

function PageLoading() {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#fff7f0] animate-[ldIn_.3s_ease-out_.12s_both]">
      <div
        className="absolute inset-x-0 bottom-0 h-[110vh] animate-[ldHill_2.4s_cubic-bezier(.4,0,.2,1)_infinite_alternate]"
        style={{
          background:
            'radial-gradient(ellipse 75% 60% at 50% 100%, #c2410c 0%, #ff7a1a 30%, #ffb27a 52%, #ffe2cc 70%, rgba(255,247,240,0) 85%)',
        }}
      />
      <div className="relative rounded-3xl bg-transparent px-8 py-6 text-center shadow-xl">
        <img src="/BAZZO.png" alt="Bazzo" className="mx-auto h-12 w-40 object-contain" />
        <div className="mx-auto mt-4 h-1.5 w-28 overflow-hidden rounded-full bg-orange-100">
          <div className="h-full w-1/2 animate-[loadingBar_1.1s_ease-in-out_infinite] rounded-full bg-gradient-flame" />
        </div>
      </div>
    </div>
  );
} 

function MaintenanceScreen() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-5 py-10">
      <section className="w-full max-w-lg rounded-3xl bg-white p-8 text-center shadow-xl sm:p-12">
        <img src="/BAZZO.png" alt="Bazzo" className="mx-auto h-14 w-44 object-contain object-center" />
        <div className="mx-auto mt-7 flex h-16 w-16 items-center justify-center rounded-full bg-flame-50">
          <Wrench size={28} className="text-flame-600" />
        </div>
        <h1 className="mt-5 text-2xl font-black text-ink">We are closed for maintenance</h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-500">
          We are currently updating the website and will be back very soon. Thank you for your patience!
        </p>
      </section>
    </main>
  );
}

function StorefrontLayout() {
  const { pathname } = useLocation();
  const { settings } = useStore();
  if (settings.maintenance_mode) return <MaintenanceScreen />;
  return (
    <>
  <ShaderBackground />
      <Header />
      <FreeShippingBar />
      <main key={pathname} className="page-enter min-h-[60vh]">
        <Suspense fallback={<PageLoading />}>
          <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/track" element={<TrackOrderPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/orders" element={<OrderHistoryPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/refund-policy" element={<RefundPolicyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/sourcing" element={<SourcingPage />} />
          <Route path="/marketing" element={<MarketingPage />} />
          <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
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
    <Suspense fallback={<PageLoading />}>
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
    </Suspense>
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
          <h1 className="text-xl font-black">The store connection is unavailable</h1>
          <p className="mt-2 text-sm leading-relaxed">
            This deployment could not load the Supabase connection details yet.
          </p>
        </div>
        <div className="mt-6 space-y-3 text-sm text-neutral-600">
          <p>Check that the Cloudflare Pages project is connected to the correct Supabase project:</p>
          <div className="rounded-xl bg-flame-50 p-4 font-mono text-xs font-bold text-flame-800">
            <p>VITE_SUPABASE_URL</p>
            <p className="mt-2">VITE_SUPABASE_ANON_KEY</p>
          </div>
          <p>Save the Cloudflare Pages settings and deploy the project again.</p>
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
