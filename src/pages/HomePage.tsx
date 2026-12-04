import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useStore } from '../context/StoreContext';
import { useProducts } from '../hooks/useProducts';
import { ProductCard } from '../components/ProductCard';
import { Reveal } from '../components/Reveal';
import { Countdown } from '../components/Countdown';
import { CATEGORIES } from '../lib/types';
import type { Banner, Product } from '../lib/types';
import { FALLBACK_BANNERS } from '../lib/catalog';
import { pickedForUser } from '../lib/recommend';
import {
  Shirt, Sparkles, UtensilsCrossed, Smartphone, Armchair, Flower2, Baby, ShoppingBasket,
  Truck, ShieldCheck, BadgePercent, Headphones, ChevronLeft, ChevronRight, Star, Quote,
} from 'lucide-react';

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  Fashion: <Shirt />,
  Cosmetics: <Sparkles />,
  Food: <UtensilsCrossed />,
  Electronics: <Smartphone />,
  Home: <Armchair />,
  Beauty: <Flower2 />,
  Kids: <Baby />,
  Grocery: <ShoppingBasket />,
};

const TESTIMONIALS = [
  {
    name: 'Rahim Uddin', city: 'Dhaka', rating: 5,
    text: 'Ordered a Walton TV and groceries together. Delivered next day, everything packed perfectly. Bazzo is now my go-to store.',
  },
  {
    name: 'Nusrat Jahan', city: 'Khulna', rating: 5,
    text: 'The saree I bought is even more beautiful than the photos. Cash on delivery made it so easy to trust them the first time.',
  },
  {
    name: 'Tanvir Hasan', city: 'Chattogram', rating: 4,
    text: 'Prices are honest and the flash deals are real. Customer support replied on WhatsApp within minutes. Highly recommended.',
  },
  {
    name: 'Sadia Islam', city: 'Sylhet', rating: 5,
    text: 'From panjabi to baby toys, I shop everything here now. Love the Bangla language option for my mother!',
  },
];

const WHY = [
  { icon: Truck, title: 'Fast Nationwide Delivery', text: '24-72 hours across Bangladesh, next-day inside Khulna.' },
  { icon: ShieldCheck, title: '100% Authentic Products', text: 'Every item sourced from authorized suppliers.' },
  { icon: BadgePercent, title: 'Real Flash Deals', text: 'Genuine discounts daily, no inflated price games.' },
  { icon: Headphones, title: 'Friendly Support', text: 'Call, WhatsApp or message us 9 AM - 10 PM every day.' },
];

export function HomePage() {
  const { lang, tr, cat } = useStore();
  const { products, loading } = useProducts();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [slide, setSlide] = useState(0);
  const touchStartX = { current: null as { x: number } | null };

  const [flashEnd, setFlashEnd] = useState(() => {
    // daily flash deal resets every night at midnight Dhaka time
    const now = new Date();
    const dhaka = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Dhaka' }));
    dhaka.setHours(24, 0, 0, 0);
    return dhaka.getTime();
  });

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = { x: e.touches[0].clientX };
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartX.current || banners.length < 2) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current.x;
    if (Math.abs(dx) > 48) {
      setSlide((s) =>
        dx < 0 ? (s + 1) % banners.length : (s - 1 + banners.length) % banners.length
      );
    }
    touchStartX.current = null;
  };

  useEffect(() => {
    supabase.from('banners').select('*').eq('active', true).order('sort_order').then(({ data }) => {
      setBanners(data?.length ? data : FALLBACK_BANNERS);
    });
  }, []);

  useEffect(() => {
    if (banners.length < 2) return;
    const id = setInterval(() => setSlide((s) => (s + 1) % banners.length), 5000);
    return () => clearInterval(id);
  }, [banners.length]);

  const flashProducts = products.filter((p) => p.flash_deal).slice(0, 4);
  // Most-choice block: the strongest products get the prime home-page spot.
  const topChoice = [...products]
    .filter((p) => p.stock > 0)
    .sort((a, b) => (b.rating * Math.log10(b.rating_count + 1)) - (a.rating * Math.log10(a.rating_count + 1)))
    .slice(0, 8);
  const featured = products.filter((p) => p.featured).slice(0, 8);
  const bestsellers = products.filter((p) => p.bestseller).slice(0, 8);
  const newArrivals = products.filter((p) => p.new_arrival).slice(0, 8);
  const picked = pickedForUser(products, 4);

  const heroText = (b: Banner) => ({
    title: lang === 'bn' ? b.title_bn : b.title_en,
    subtitle: lang === 'bn' ? b.subtitle_bn : b.subtitle_en,
  });

  return (
    <div>
      {/* ================= HERO SLIDER ================= */}
      <section
        className="relative h-[380px] overflow-hidden bg-flame-600 sm:h-[440px] md:h-[520px]"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {banners.map((b, i) => {
          const ht = heroText(b);
          return (
            <div key={b.id} className={`hero-slide absolute inset-0 ${i === slide ? 'opacity-100' : 'opacity-0'}`}>
              <img
                src={b.image_url}
                alt={ht.title}
                className="h-full w-full object-cover"
                {...(i === 0 ? { fetchpriority: 'high' as const } : { loading: 'lazy' as const, decoding: 'async' as const })}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-orange-950/80 via-orange-800/45 to-transparent" />
              <div className="absolute inset-0 flex items-center">
                <div className="mx-auto w-full max-w-8xl px-5 sm:px-6 md:px-10">
                  <div className={`max-w-2xl ${i === slide ? 'animate-[fadeInUp_.8s_ease]' : ''}`}>
                    {b.badge && (
                      <span className="mb-3 inline-block rounded-full bg-gradient-flame px-4 py-1.5 text-xs font-bold tracking-widest text-white md:mb-4">
                        {b.badge}
                      </span>
                    )}
                    <h1 className="text-3xl font-black leading-tight text-white drop-shadow-lg sm:text-4xl md:text-6xl">
                      {ht.title}
                    </h1>
                    <p className="mt-3 text-sm text-white/90 drop-shadow sm:mt-4 sm:text-base md:text-lg">{ht.subtitle}</p>
                    <Link
                      to={b.cta_link}
                      className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-flame px-8 py-3.5 text-sm font-bold text-white shadow-xl shadow-orange-900/40 transition hover:scale-105 active:scale-95 sm:mt-8 md:px-9 md:py-4"
                    >
                      {tr('shopNow')}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {banners.length > 1 && (
          <>
            <button
              onClick={() => setSlide((s) => (s - 1 + banners.length) % banners.length)}
              className="absolute left-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/15 p-3 text-white backdrop-blur transition hover:bg-flame-600 sm:block"
              aria-label="previous slide"
            >
              <ChevronLeft size={22} />
            </button>
            <button
              onClick={() => setSlide((s) => (s + 1) % banners.length)}
              className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/15 p-3 text-white backdrop-blur transition hover:bg-flame-600 sm:block"
              aria-label="next slide"
            >
              <ChevronRight size={22} />
            </button>
            <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-2">
              {banners.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setSlide(i)}
                  className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${i === slide ? 'w-8 bg-flame-500' : 'bg-white/50'}`}
                  aria-label={`slide ${i + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </section>

      {/* marquee strip */}
      <div className="overflow-hidden bg-flame-50 py-2.5">
        <div className="flex w-max animate-marquee gap-10 text-sm font-semibold text-flame-800">
          {[0, 1].map((n) => (
            <div key={n} className="flex gap-10">
              {['CASH ON DELIVERY', 'DELIVERY IN 24-72 HOURS', '100% AUTHENTIC', 'EASY RETURNS', 'BEST PRICES IN BANGLADESH'].map((txt) => (
                <span key={txt} className="flex items-center gap-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-flame-500" /> {txt}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ================= CATEGORIES ================= */}
      <section className="mx-auto max-w-8xl px-4 py-14">
        <Reveal>
          <SectionTitle title={tr('categories')} link="/shop" />
        </Reveal>
        <div className="mt-8 grid grid-cols-4 gap-2 sm:gap-4 md:grid-cols-8">
          {CATEGORIES.map((c, i) => (
            <Reveal key={c} delay={i * 50}>
              <Link
                to={`/shop?category=${encodeURIComponent(c)}`}
                className="group flex flex-col items-center gap-2.5 rounded-2xl p-1.5 transition active:scale-95 sm:gap-3"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-flame-50 text-flame-600 transition-all duration-300 group-hover:scale-110 group-hover:bg-gradient-flame group-hover:text-white sm:h-[4.5rem] sm:w-[4.5rem] md:h-20 md:w-20 [&_svg]:h-6 [&_svg]:w-6 sm:[&_svg]:h-7 sm:[&_svg]:w-7">
                  {CATEGORY_ICONS[c]}
                </div>
                <span className="text-[11px] font-semibold leading-tight text-neutral-700 transition group-hover:text-flame-600 sm:text-xs md:text-sm">
                  {cat(c)}
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================= FLASH DEAL — daily timer ================= */}
      {flashProducts.length > 0 && (
        <section className="bg-gradient-to-r from-orange-50 via-white to-red-50 py-14">
          <div className="mx-auto max-w-8xl px-4">
            <Reveal>
              <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-orange-200 bg-white px-5 py-5 shadow-lg shadow-orange-100 sm:px-6 md:flex-row md:items-center">
                <div>
                  <h2 className="text-xl font-black text-flame-700 sm:text-2xl md:text-3xl">
                    ⚡ {tr('flashDeal')}
                  </h2>
                  <p className="mt-1 text-sm font-semibold text-neutral-600">
                    {lang === 'bn' ? '🔥 আজকের বিশেষ দাম — রাত ১২টায় শেষ!' : '🔥 Today only prices — gone at midnight!'}
                  </p>
                </div>
                <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
                  <span className="text-sm font-bold uppercase tracking-wide text-flame-600">{tr('endsIn')}</span>
                  <Countdown target={flashEnd} boxClassName="!bg-flame-600" />
                </div>
              </div>
            </Reveal>
            <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
              {flashProducts.map((p, i) => (
                <Reveal key={p.id} delay={i * 60}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= PICKED FOR YOU (learns from views) ================= */}
      {picked.length > 0 && (
        <section className="bg-gradient-to-r from-orange-50 via-white to-red-50 py-14">
          <div className="mx-auto max-w-8xl px-4">
            <Reveal>
              <SectionTitle title={tr('pickedForYou')} />
            </Reveal>
            <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
              {picked.map((p, i) => (
                <Reveal key={p.id} delay={i * 60}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= MOST CHOICE (what customers actually love) ================= */}
      <ProductSection
        title={lang === 'bn' ? '🔥 সবার পছন্দ' : '🔥 Most Choice'} link="/shop" items={topChoice} loading={loading}
      />

      {/* ================= FEATURED ================= */}
      <ProductSection
        title={tr('featured')} link="/shop" items={featured} loading={loading}
      />

      {/* ================= BEST SELLERS ================= */}
      <div className="bg-orange-50/40">
        <ProductSection title={tr('bestSellers')} link="/shop" items={bestsellers} loading={loading} />
      </div>

      {/* ================= NEW ARRIVALS ================= */}
      <ProductSection title={tr('newArrivals')} link="/shop" items={newArrivals} loading={loading} />

      {/* ================= WHY BAZZO ================= */}
      <section className="mx-auto max-w-8xl px-4 py-16">
        <Reveal>
          <h2 className="text-center text-3xl font-black text-ink md:text-4xl">{tr('whyBazzo')}</h2>
          <p className="mt-3 text-center text-neutral-500">
            {lang === 'bn' ? 'যে কারণে হাজারো গ্রাহক ব্যাজোকে বিশ্বাস করেন' : 'Why thousands of customers trust Bazzo every day'}
          </p>
        </Reveal>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map((w, i) => (
            <Reveal key={w.title} delay={i * 80}>
              <div className="group rounded-2xl border border-neutral-100 p-7 text-center transition-all duration-300 hover:border-flame-200 hover:shadow-lg">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-flame-50 text-flame-600 transition-all duration-300 group-hover:bg-gradient-flame group-hover:text-white [&_svg]:h-6 [&_svg]:w-6">
                  <w.icon />
                </div>
                <h3 className="mt-4 font-bold text-ink">{w.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-500">{w.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================= TESTIMONIALS ================= */}
      <section className="bg-neutral-50 py-16">
        <div className="mx-auto max-w-8xl px-4">
          <Reveal>
            <h2 className="text-center text-3xl font-black text-ink md:text-4xl">{tr('testimonials')}</h2>
          </Reveal>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TESTIMONIALS.map((tst, i) => (
              <Reveal key={tst.name} delay={i * 80}>
                <div className="flex h-full flex-col rounded-2xl bg-white p-6 shadow-sm">
                  <Quote size={22} className="text-flame-500" />
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-neutral-600">"{tst.text}"</p>
                  <div className="mt-4 flex items-center gap-1 text-amber-400">
                    {Array.from({ length: tst.rating }).map((_, s) => (
                      <Star key={s} size={14} fill="currentColor" />
                    ))}
                  </div>
                  <div className="mt-3 border-t border-neutral-100 pt-3">
                    <p className="text-sm font-bold text-ink">{tst.name}</p>
                    <p className="text-xs text-neutral-400">{tst.city}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

function SectionTitle({ title, link }: { title: string; link?: string }) {
  return (
    <div className="flex items-end justify-between">
      <div>
        <h2 className="text-2xl font-black text-ink md:text-3xl">{title}</h2>
        <div className="mt-2 h-1 w-14 rounded-full bg-gradient-flame" />
      </div>
      {link && (
        <Link to={link} className="text-sm font-bold text-flame-600 transition hover:text-flame-700">
          View All →
        </Link>
      )}
    </div>
  );
}

function Section({ title, link }: { title: string; link?: string }) {
  return (
    <section className="mx-auto max-w-8xl px-4 py-14">
      <Reveal><SectionTitle title={title} link={link} /></Reveal>
    </section>
  );
}

function ProductSection({ title, link, items, loading }: { title: string; link?: string; items: Product[]; loading: boolean }) {
  return (
    <section className="mx-auto max-w-8xl px-4 py-14">
      <Reveal><SectionTitle title={title} link={link} /></Reveal>
      {loading ? (
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl bg-neutral-100" />
          ))}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {items.map((p, i) => (
            <Reveal key={p.id} delay={i * 60}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
