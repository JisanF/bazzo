import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatTaka, computeDiscount } from '../lib/constants';
import type { Product } from '../lib/types';
import { Heart, ShoppingBag, Star, Eye } from 'lucide-react';

interface Props {
  product: Product;
  compact?: boolean;
}

export function ProductCard({ product, compact = false }: Props) {
  const { lang, tr, addToCart, wishlist, toggleWishlist } = useStore();
  const discount = computeDiscount(product.price, product.old_price);
  const inWishlist = wishlist.includes(product.id);
  const inStock = product.stock > 0;

  return (
    <div className="group relative flex flex-col rounded-2xl border-2 border-black-200 shadow-md shadow-black-100/70 bg-transparent overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-black-100/60 hover:-translate-y-1">
      <Link to={`/product/${product.slug}`} className="relative block overflow-hidden bg-neutral-50">
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          decoding="async"
          className={`w-full object-cover transition-transform duration-500 group-hover:scale-105 ${compact ? 'h-40' : 'h-52'}`}
        />
        {discount > 0 && (
          <span className="absolute top-3 left-3 rounded-full bg-gradient-to-r from-orange-500 to-orange-700 px-2.5 py-1 text-[11px] font-bold text-white shadow">
            -{discount}%
          </span>
        )}
        {!inStock && (
          <span className="absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-[2px] text-sm font-bold text-ink">
            {tr('outOfStock')}
          </span>
        )}
        {inStock && product.stock <= 5 && (
          <span className="absolute bottom-3 left-3 rounded-full bg-mint-500 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow">
            {product.stock} left
          </span>
        )}
      </Link>

      <button
        onClick={() => toggleWishlist(product.id)}
        aria-label="wishlist"
        className={`absolute top-2.5 right-2.5 rounded-full p-2 shadow transition-all duration-200 active:scale-90 sm:top-3 sm:right-3 ${
          inWishlist ? 'bg-flame-500 text-white' : 'bg-white text-neutral-500 opacity-100 sm:opacity-0 group-hover:opacity-100'
        }`}
      >
        <Heart size={16} fill={inWishlist ? 'currentColor' : 'none'} />
      </button>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-flame-600">
          {product.category}
        </span>
        <Link
          to={`/product/${product.slug}`}
          className="clamp-2 text-sm font-semibold leading-snug text-ink hover:text-flame-600 transition-colors"
        >
          {product.name}
        </Link>
        <div className="flex items-center gap-1 text-amber-400">
          <Star size={13} fill="currentColor" />
          <span className="text-xs font-semibold text-neutral-600">
            {Number(product.rating).toFixed(1)} ({product.rating_count})
          </span>
        </div>
        <div className="mt-auto flex items-end justify-between pt-2">
          <div>
            <p className="text-lg font-extrabold text-ink leading-none">{formatTaka(product.price)}</p>
            {product.old_price && product.old_price > product.price && (
              <p className="text-xs text-neutral-400 line-through">{formatTaka(product.old_price)}</p>
            )}
          </div>
          <button
            onClick={() => addToCart(product)}
            disabled={!inStock}
            className="rounded-full bg-gradient-flame p-3 text-white shadow-md shadow-orange-200 transition-all duration-200 hover:scale-105 hover:shadow-lg hover:shadow-orange-300 disabled:opacity-30 disabled:cursor-not-allowed active:scale-90"
            aria-label={tr('addToCart')}
          >
            <ShoppingBag size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
