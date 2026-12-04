import type { Product } from './types';

/* Lightweight on-device recommendation engine.
   Every product page view is remembered in localStorage; views are scored by
   category interest and recency. Works from the very first product added —
   no accounts, no server round-trip. */

const KEY = 'bazzo_view_history';
const MAX_IDS = 24;

type ViewStats = { ids: string[]; cats: Record<string, number> };

export function recordProductView(id: string, category: string): void {
  try {
    const stats = getViewStats();
    stats.ids = [id, ...stats.ids.filter((v: string) => v !== id)].slice(0, MAX_IDS);
    stats.cats[category] = (stats.cats[category] || 0) + 1;
    localStorage.setItem(KEY, JSON.stringify(stats));
  } catch {
    // storage unavailable (private mode) — recommendations just stay generic
  }
}

export function getViewStats(): ViewStats {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ids: [], cats: {} };
    const parsed = JSON.parse(raw) as ViewStats;
    return { ids: Array.isArray(parsed.ids) ? parsed.ids : [], cats: parsed.cats || {} };
  } catch {
    return { ids: [], cats: {} };
  }
}

function score(p: Product, stats: ViewStats): number {
  let s = (stats.cats[p.category] || 0) * 10;
  const seen = stats.ids.indexOf(p.id);
  if (seen >= 0) s += Math.max(0, MAX_IDS - seen) * 2; // recency boost
  if (p.bestseller) s += 4;
  if (p.featured) s += 3;
  if (p.flash_deal) s += 3;
  return s + p.rating;
}

/* Top picks for the visitor. With history: what their views say they like.
   Without history (first visit): popular products instead. */
export function pickedForUser(products: Product[], limit = 4): Product[] {
  const stats = getViewStats();
  if (stats.ids.length === 0) {
    return [...products]
      .sort((a, b) => (b.bestseller ? 1 : 0) - (a.bestseller ? 1 : 0) || b.rating - a.rating)
      .slice(0, limit);
  }
  return [...products].sort((a, b) => score(b, stats) - score(a, stats)).slice(0, limit);
}

/* Related products on a product page: same category first, then topped up
   with the visitor's other interests so the row is always full. */
export function relatedFor(product: Product, products: Product[], limit = 4): Product[] {
  const stats = getViewStats();
  const sameCategory = products.filter((p) => p.category === product.category && p.id !== product.id);
  const fillers = pickedForUser(products, products.length)
    .filter((p) => p.id !== product.id && !sameCategory.some((s) => s.id === p.id));
  return [...sameCategory, ...fillers].slice(0, limit);
}
