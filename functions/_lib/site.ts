// Shared by the SEO functions (product page meta, sitemap.xml, llms.txt).
// The Supabase address + publishable key are public by design (they are also in the website code).
export const SITE = 'https://bazzo.new.tg';
const SUPABASE_URL = 'https://jsuxmapdyrkiezvfspql.supabase.co';
const SUPABASE_KEY = 'sb_publishable_wzCCLotVTZUV9cGkRi2VKQ_8KbDPYlh';

export interface SeoProduct {
  name: string;
  slug: string;
  description: string;
  category: string;
  price: number;
  old_price: number | null;
  stock: number;
  images: string[] | null;
}

// Returns the list, or null if the database could not be reached (so callers can fall back safely).
export async function fetchProducts(select: string, extra = ''): Promise<SeoProduct[] | null> {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/products?select=${select}${extra}`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return null;
    return (await res.json()) as SeoProduct[];
  } catch {
    return null;
  }
}

export const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Plain one-line text for descriptions (descriptions can contain simple markup).
export function plain(s: string, max = 160): string {
  const t = String(s || '').replace(/<[^>]*>/g, ' ').replace(/[*#`~]+/g, '').replace(/^\s*>\s*/gm, '').replace(/\s+/g, ' ').trim();
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t;
}

export function absUrl(u: string): string {
  try { return new URL(u, SITE).toString(); } catch { return `${SITE}/BAZZO.png`; }
}

export const taka = (n: number) => `৳${Number(n).toLocaleString('en-US')}`;
