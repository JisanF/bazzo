import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useProducts } from '../hooks/useProducts';
import { ProductCard } from '../components/ProductCard';
import { Reveal } from '../components/Reveal';
import { formatTaka, computeDiscount } from '../lib/constants';
import { recordProductView, relatedFor } from '../lib/recommend';
import { mediaKind, embedUrl, isHttpUrl } from '../lib/media';
import type { Product } from '../lib/types';
import {
  Star, Heart, Share2, ShoppingBag, Zap, Minus, Plus, ChevronRight, Truck, ShieldCheck, Check,
} from 'lucide-react';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { tr, addToCart, wishlist, toggleWishlist } = useStore();
  const { products, loading } = useProducts();

  const [qty, setQty] = useState(1);
  const [imgIdx, setImgIdx] = useState(0);
  const [added, setAdded] = useState(false);
  const [shared, setShared] = useState(false);

  const product = useMemo(() => products.find((p) => p.slug === slug), [products, slug]);
  const related = useMemo(() => product ? relatedFor(product, products, 4) : [], [product, products]);

  useEffect(() => {
    if (product) recordProductView(product.id, product.category);
  }, [product]);

  useEffect(() => { setQty(1); setImgIdx(0); }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-8xl px-4 py-10">
        <div className="grid gap-10 md:grid-cols-2">
          <div className="aspect-square animate-pulse rounded-3xl bg-neutral-100" />
          <div className="space-y-4">
            <div className="h-8 w-3/4 animate-pulse rounded bg-neutral-100" />
            <div className="h-6 w-1/3 animate-pulse rounded bg-neutral-100" />
            <div className="h-24 animate-pulse rounded bg-neutral-100" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex flex-col items-center py-28 text-center">
        <p className="text-2xl font-black text-ink">Product not found</p>
        <button onClick={() => navigate('/shop')} className="mt-6 rounded-full bg-gradient-flame px-8 py-3 font-bold text-white">
          Back to Shop
        </button>
      </div>
    );
  }

  const discount = computeDiscount(product.price, product.old_price);
  const inStock = product.stock > 0;
  const inWishlist = wishlist.includes(product.id);
  const handleAdd = () => {
    addToCart(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  const handleBuyNow = () => {
    addToCart(product, qty);
    navigate('/checkout');
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: product.name, url }); return; } catch { /* cancelled */ }
    }
    await navigator.clipboard.writeText(url);
    setShared(true);
    setTimeout(() => setShared(false), 1600);
  };

  return (
    <div className="mx-auto max-w-8xl px-4 py-8">
      <nav className="mb-6 flex items-center gap-1.5 text-sm text-neutral-400">
        <Link to="/" className="hover:text-flame-600">Home</Link>
        <ChevronRight size={14} />
        <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-flame-600">
          {product.category}
        </Link>
        <ChevronRight size={14} />
        <span className="truncate font-semibold text-neutral-600">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* gallery */}
        <div>
          <div className="relative overflow-hidden rounded-3xl bg-neutral-50">
            <img
              src={product.images[imgIdx]}
              alt={product.name}
              decoding="async"
              className="aspect-square w-full object-cover transition-transform duration-500 hover:scale-105"
            />
            {discount > 0 && (
              <span className="absolute left-5 top-5 rounded-full bg-gradient-flame px-4 py-1.5 text-sm font-bold text-white shadow-lg">
                -{discount}% OFF
              </span>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="mt-4 flex gap-3">
              {product.images.map((img, i) => (
                <button
                  key={img}
                  onClick={() => setImgIdx(i)}
                  className={`overflow-hidden rounded-xl border-2 transition ${i === imgIdx ? 'border-flame-500' : 'border-transparent opacity-60 hover:opacity-100'}`}
                >
                  <img src={img} alt="" loading="lazy" decoding="async" className="h-20 w-20 object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* info */}
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-flame-600">{product.category}</span>
          <h1 className="mt-2 text-3xl font-black leading-tight text-ink md:text-4xl">{product.name}</h1>

          <div className="mt-3 flex items-center gap-2">
            <div className="flex text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={16} fill={i < Math.round(product.rating) ? 'currentColor' : 'none'} />
              ))}
            </div>
            <span className="text-sm font-semibold text-neutral-600">
              {Number(product.rating).toFixed(1)} ({product.rating_count} reviews)
            </span>
          </div>

          <div className="mt-5 flex items-end gap-4">
            <span className="text-4xl font-black text-ink">{formatTaka(product.price)}</span>
            {product.old_price && product.old_price > product.price && (
              <>
                <span className="text-xl text-neutral-400 line-through">{formatTaka(product.old_price)}</span>
                <span className="mb-1 rounded-full bg-flame-50 px-2.5 py-0.5 text-sm font-bold text-flame-600">
                  Save {formatTaka(product.old_price - product.price)}
                </span>
              </>
            )}
          </div>

          <div className="mt-4">
            {inStock ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-500/10 px-4 py-1.5 text-sm font-bold text-mint-600">
                <Check size={15} /> {tr('inStock')} {product.stock <= 10 && `(only ${product.stock} left)`}
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-red-50 px-4 py-1.5 text-sm font-bold text-red-600">
                {tr('outOfStock')}
              </span>
            )}
          </div>

          <p className="mt-6 leading-relaxed text-neutral-600">{product.description}</p>

          {(product.media_urls || []).filter(isHttpUrl).length > 0 && (
            <div className="mt-6 space-y-4">
              {(product.media_urls || []).filter(isHttpUrl).map((url, i) => {
                const kind = mediaKind(url);
                if (kind === 'image') {
                  return <img key={i} src={url} alt={`${product.name} detail ${i + 1}`} loading="lazy" decoding="async" className="w-full rounded-2xl object-cover" />;
                }
                if (kind === 'video') {
                  return <video key={i} src={url} controls preload="none" className="w-full rounded-2xl bg-black" />;
                }
                return (
                  <div key={i} className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
                    <iframe
                      src={embedUrl(url)}
                      title={`${product.name} video ${i + 1}`}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                      className="absolute inset-0 h-full w-full"
                    />
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <div className="flex items-center overflow-hidden rounded-full border-2 border-neutral-200">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-3 transition hover:bg-neutral-100" aria-label="decrease"
              >
                <Minus size={16} />
              </button>
              <span className="w-12 text-center text-lg font-bold tabular-nums">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}
                className="p-3 transition hover:bg-neutral-100" aria-label="increase"
              >
                <Plus size={16} />
              </button>
            </div>

            <button
              onClick={handleAdd}
              disabled={!inStock}
              className={`flex flex-1 items-center justify-center gap-2 rounded-full px-8 py-3.5 font-bold text-white transition-all duration-300 sm:flex-none ${
                added ? 'bg-mint-500' : 'bg-gradient-flame hover:opacity-90'
              } disabled:cursor-not-allowed disabled:opacity-40`}
            >
              {added ? <><Check size={18} /> Added!</> : <><ShoppingBag size={18} /> {tr('addToCart')}</>}
            </button>

            <button
              onClick={handleBuyNow}
              disabled={!inStock}
              className="flex items-center justify-center gap-2 rounded-full bg-gradient-flame px-8 py-3.5 font-bold text-white shadow-lg shadow-orange-200 transition hover:opacity-90 disabled:opacity-40"
            >
              <Zap size={18} className="text-flame-400" /> {tr('buyNow')}
            </button>

            <button
              onClick={() => toggleWishlist(product.id)}
              className={`rounded-full border-2 p-3 transition ${inWishlist ? 'border-flame-500 bg-flame-50 text-flame-600' : 'border-neutral-200 text-neutral-500 hover:border-flame-500 hover:text-flame-600'}`}
              aria-label="wishlist"
            >
              <Heart size={18} fill={inWishlist ? 'currentColor' : 'none'} />
            </button>

            <button
              onClick={handleShare}
              className="rounded-full border-2 border-neutral-200 p-3 text-neutral-500 transition hover:border-flame-500 hover:text-flame-600"
              aria-label="share"
            >
              {shared ? <Check size={18} /> : <Share2 size={18} />}
            </button>
          </div>

          <div className="mt-8 grid gap-4 rounded-2xl bg-neutral-50 p-6 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <Truck size={20} className="mt-0.5 shrink-0 text-flame-600" />
              <div>
                <p className="text-sm font-bold text-ink">Fast Delivery...</p>
                <p className="text-xs text-neutral-500">24-72 hrs across Bangladesh 😃</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck size={20} className="mt-0.5 shrink-0 text-mint-500" />
              <div>
                <p className="text-sm font-bold text-ink">Authentic Product ✅</p>
                <p className="text-xs text-neutral-500">100% genuine, checked before dispatch 🔍</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <Reveal>
            <h2 className="text-2xl font-black text-ink md:text-3xl">{tr('related')}</h2>
            <div className="mt-2 h-1 w-14 rounded-full bg-gradient-flame" />
          </Reveal>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
