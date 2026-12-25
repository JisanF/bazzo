// Cloudflare Pages Function (free). For every /product/<slug> request it serves the normal website page,
// but with the product's own title, description, picture and "Product" data filled in the HTML.
// Why: Facebook, WhatsApp, Messenger, Telegram and other link-preview crawlers do not run JavaScript,
// so without this every product link would show the home page card.
import { SITE, esc, plain, absUrl, fetchProducts } from '../_lib/site';

type Ctx = { request: Request; params: { slug?: string | string[] }; next: () => Promise<Response> };

function setTag(html: string, re: RegExp, tag: string): string {
  return re.test(html) ? html.replace(re, tag) : html.replace('</head>', `    ${tag}\n  </head>`);
}

export const onRequestGet = async ({ params, next }: Ctx): Promise<Response> => {
  const page = await next();
  const type = page.headers.get('content-type') || '';
  if (!type.includes('text/html')) return page;

  const slug = decodeURIComponent(String(Array.isArray(params.slug) ? params.slug[0] : params.slug || ''));
  if (!slug || slug.length > 160) return page;

  const rows = await fetchProducts('name,slug,description,category,price,old_price,stock,images', `&slug=eq.${encodeURIComponent(slug)}&limit=1`);
  if (rows === null) return page;                       // database unreachable: plain page, never break the site
  const p = rows[0];
  if (!p) {                                             // unknown product: tell Google it is gone
    return new Response(await page.text(), { status: 404, headers: page.headers });
  }

  const url = `${SITE}/product/${encodeURIComponent(p.slug)}`;
  const title = `${p.name} - ${taka(p.price)} | Bazzo`;
  const desc = plain(p.description, 155) || `Buy ${p.name} online at Bazzo. Cash on delivery all over Bangladesh.`;
  const images = (p.images || []).filter(Boolean).slice(0, 4).map(absUrl);
  const image = images[0] || `${SITE}/og-image.jpg`;
  const inStock = p.stock > 0;

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: plain(p.description, 500) || p.name,
    sku: p.slug,
    category: p.category,
    image: images.length ? images : [image],
    brand: { '@type': 'Brand', name: 'Bazzo' },
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'BDT',
      price: String(p.price),
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@type': 'Organization', name: 'Bazzo' },
    },
  };
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Shop', item: `${SITE}/shop` },
      { '@type': 'ListItem', position: 3, name: p.name, item: url },
    ],
  };
  const json = (o: unknown) => JSON.stringify(o).replace(/</g, '\\u003c');

  let html = await page.text();
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  html = setTag(html, /<meta\s+name="description"[^>]*>/, `<meta name="description" content="${esc(desc)}" />`);
  html = setTag(html, /<meta\s+property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(title)}" />`);
  html = setTag(html, /<meta\s+property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(desc)}" />`);
  html = setTag(html, /<meta\s+property="og:type"[^>]*>/, `<meta property="og:type" content="product" />`);
  html = setTag(html, /<meta\s+property="og:url"[^>]*>/, `<meta property="og:url" content="${esc(url)}" />`);
  html = setTag(html, /<meta\s+property="og:image"[^>]*>/, `<meta property="og:image" content="${esc(image)}" />`);
  html = html.replace(/<meta\s+property="og:image:(width|height|alt)"[^>]*>\s*/g, '');
  html = setTag(html, /<meta\s+name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${esc(title)}" />`);
  html = setTag(html, /<meta\s+name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${esc(desc)}" />`);
  html = setTag(html, /<meta\s+name="twitter:image"[^>]*>/, `<meta name="twitter:image" content="${esc(image)}" />`);
  html = setTag(html, /<link\s+rel="canonical"[^>]*>/, `<link rel="canonical" href="${esc(url)}" />`);
  html = html.replace('</head>', `    <meta property="product:price:amount" content="${p.price}" />\n    <meta property="product:price:currency" content="BDT" />\n    <script type="application/ld+json">${json(ld)}</script>\n    <script type="application/ld+json">${json(crumbs)}</script>\n  </head>`);

  const headers = new Headers(page.headers);
  headers.set('Content-Type', 'text/html; charset=utf-8');
  headers.set('Cache-Control', 'public, max-age=0, s-maxage=300');
  headers.delete('Content-Length');
  return new Response(html, { status: 200, headers });
};

function taka(n: number) { return `৳${Number(n).toLocaleString('en-US')}`; }
