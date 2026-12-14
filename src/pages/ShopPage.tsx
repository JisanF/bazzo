import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useProducts } from '../hooks/useProducts';
import { Reveal } from '../components/Reveal';
import { ProductCard } from '../components/ProductCard';
import { CATEGORIES } from '../lib/types';
import { Search, SlidersHorizontal, X, PackageX } from 'lucide-react';

const SORTS = [
  { id: 'newest', en: 'Newest', bn: 'নতুন' },
  { id: 'price_low', en: 'Low Price', bn: 'কম দাম' },
  { id: 'price_high', en: 'High Price', bn: 'বেশি দাম' },
  { id: 'popular', en: 'Popular', bn: 'জনপ্রিয়' },
] as const;

export function ShopPage() {
  const { lang, cat } = useStore();
  const { products, loading } = useProducts();
  const [params, setParams] = useSearchParams();

  const [search, setSearch] = useState(params.get('q') || '');
  const [category, setCategory] = useState(params.get('category') || '');
  const [maxPrice, setMaxPrice] = useState(50000);
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState<string>('newest');
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    setCategory(params.get('category') || '');
    setSearch(params.get('q') || '');
  }, [params]);

  const filtered = useMemo(() => {
    let list = [...products];
    if (category) list = list.filter((p) => p.category === category);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
    }
    list = list.filter((p) => p.price <= maxPrice && Number(p.rating) >= minRating);
    switch (sort) {
      case 'price_low': list.sort((a, b) => a.price - b.price); break;
      case 'price_high': list.sort((a, b) => b.price - a.price); break;
      case 'popular': list.sort((a, b) => b.rating_count - a.rating_count); break;
      default: list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
    return list;
  }, [products, category, search, maxPrice, minRating, sort]);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  };

  const filterPanel = (
    <div className="space-y-7">
      <div>
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-ink">
          {lang === 'bn' ? 'ক্যাটাগরি' : 'Category'}
        </h3>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => { setCategory(''); setParam('category', ''); }}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${!category ? 'bg-gradient-flame text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-flame-50'}`}
          >
            {lang === 'bn' ? 'সব' : 'All'}
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => { setCategory(c); setParam('category', c); }}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${category === c ? 'bg-gradient-flame text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-flame-50'}`}
            >
              {cat(c)}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-ink">
          {lang === 'bn' ? 'সর্বোচ্চ দাম' : 'Max Price'}
        </h3>
        <input
          type="range" min={100} max={50000} step={100}
          value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-orange-600"
        />
        <p className="mt-1 text-sm font-semibold text-flame-600">
          ৳{maxPrice.toLocaleString()}{maxPrice >= 50000 ? '+' : ''}
        </p>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-ink">
          {lang === 'bn' ? 'রেটিং' : 'Rating'}
        </h3>
        <div className="flex flex-wrap gap-2">
          {[0, 3, 4, 4.5].map((r) => (
            <button
              key={r}
              onClick={() => setMinRating(r)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${minRating === r ? 'bg-gradient-flame text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-flame-50'}`}
            >
              {r === 0 ? (lang === 'bn' ? 'সব' : 'All') : `${r}★+`}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-8xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-ink md:text-4xl">{tr_shopTitle(lang)}</h1>
        <p className="mt-2 text-neutral-500">
          {loading ? '...' : `${filtered.length} ${lang === 'bn' ? 'প্রোডাক্ট পাওয়া গেছে' : 'products found'}`}
        </p>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 items-center overflow-hidden rounded-full border-2 border-neutral-200 focus-within:border-flame-500">
          <Search size={18} className="ml-4 text-neutral-400" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); if (params.get('q')) setParam('q', e.target.value); }}
            placeholder={lang === 'bn' ? 'প্রোডাক্ট খুঁজুন...' : 'Search products...'}
            className="bare-field flex-1 bg-transparent px-3 py-2.5 text-sm outline-none"
          />
        </div>
        <div className="flex items-center overflow-hidden rounded-full border-2 border-neutral-200">
          <SlidersHorizontal size={16} className="ml-4 text-neutral-500" />
          <select
            value={sort} onChange={(e) => setSort(e.target.value)}
            className="bare-field flex-1 bg-transparent px-3 py-2.5 text-sm font-semibold outline-none"
          >
            {SORTS.map((s) => (
              <option key={s.id} value={s.id}>{lang === 'bn' ? s.bn : s.en}</option>
            ))}
          </select>
        </div>
        <button
          onClick={() => setFiltersOpen(true)}
          className="rounded-full bg-gradient-flame px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-orange-200 lg:hidden"
        >
          {lang === 'bn' ? 'ফিল্টার' : 'Filters'}
        </button>
      </div>

      <div className="flex gap-8">
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-40 rounded-2xl border border-neutral-100 bg-white p-6 shadow-sm">
            {filterPanel}
          </div>
        </aside>

        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-72 animate-pulse rounded-2xl bg-neutral-100" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <PackageX size={56} className="text-neutral-300" />
              <p className="mt-4 text-lg font-bold text-ink">
                {lang === 'bn' ? 'কোনো প্রোডাক্ট পাওয়া যায়নি' : 'No products found'}
              </p>
              <p className="mt-1 text-sm text-neutral-500">
                {lang === 'bn' ? 'অন্য কিছু খুঁজে দেখুন' : 'Try a different search or filter'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
              {filtered.map((p, i) => <Reveal key={p.id} variant="pop" once delay={(i % 4) * 60}><ProductCard product={p} /></Reveal>)}
            </div>
          )}
        </div>
      </div>

      {filtersOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4 lg:hidden" onClick={() => setFiltersOpen(false)}>
  <div className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold">{lang === 'bn' ? 'ফিল্টার' : 'Filters'}</h2>
              <button onClick={() => setFiltersOpen(false)} aria-label="close"><X size={22} /></button>
            </div>
            {filterPanel}
            <button
              onClick={() => setFiltersOpen(false)}
              className="mt-6 w-full rounded-full bg-gradient-flame py-3 font-bold text-white"
            >
              {lang === 'bn' ? 'ফলাফল দেখুন' : 'Show Results'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function tr_shopTitle(lang: 'en' | 'bn') {
  return lang === 'bn' ? 'শপ' : 'Shop';
}
