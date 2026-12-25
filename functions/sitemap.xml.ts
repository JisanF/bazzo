// Cloudflare Pages Function: builds sitemap.xml fresh, so every product you add shows up for Google/Bing by itself.
import { SITE, esc, fetchProducts } from './_lib/site';

const PAGES: Array<[string, string]> = [
  ['/', '1.0'], ['/shop', '0.9'], ['/track', '0.4'], ['/about', '0.5'], ['/contact', '0.5'], ['/faq', '0.5'],
  ['/privacy', '0.3'], ['/terms', '0.3'], ['/refund-policy', '0.3'], ['/sourcing', '0.3'], ['/marketing', '0.3'],
];

export const onRequestGet = async (): Promise<Response> => {
  const products = (await fetchProducts('slug', '&order=created_at.desc&limit=1000')) ?? [];
  const url = (loc: string, prio: string) => `  <url><loc>${esc(SITE + loc)}</loc><priority>${prio}</priority></url>`;
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    PAGES.map(([loc, prio]) => url(loc, prio)).join('\n') + '\n' +
    products.map((p) => url(`/product/${encodeURIComponent(p.slug)}`, '0.8')).join('\n') +
    `\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
};
