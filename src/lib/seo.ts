// Keeps the browser tab title, description and canonical link correct on every page
// (Google runs the site's JavaScript, so it sees these). Product pages are also filled in on the server.
const SITE = 'https://bazzo.new.tg';

interface Meta { title: string; description: string; noindex?: boolean }

const DEFAULT: Meta = {
  title: 'Bazzo | Online Shopping in Bangladesh',
  description: "Bazzo is Bangladesh's premium online store. Shop fashion, cosmetics, electronics, groceries and more with cash on delivery across the country. Everything, in one place.",
};

const PAGES: Record<string, Meta> = {
  '/': DEFAULT,
  '/shop': { title: 'Shop All Products | Bazzo', description: 'Browse fashion, cosmetics, electronics, groceries and home essentials at honest prices. Cash on delivery all over Bangladesh.' },
  '/track': { title: 'Track Your Order | Bazzo', description: 'Enter your phone number to see the live status of your Bazzo order.', noindex: true },
  '/about': { title: 'About Bazzo | Online Store in Khulna, Bangladesh', description: 'Bazzo is a Khulna-based online store delivering authentic products across Bangladesh with cash on delivery, bKash and Nagad.' },
  '/contact': { title: 'Contact Bazzo | WhatsApp & Phone Support', description: 'Reach the Bazzo team on WhatsApp or phone for order help, delivery questions and returns.' },
  '/faq': { title: 'FAQ - Delivery, Payment & Returns | Bazzo', description: 'Answers about Bazzo delivery time and charges, payment options, returns and order tracking.' },
  '/privacy': { title: 'Privacy Policy | Bazzo', description: 'How Bazzo collects, uses and protects your personal information.' },
  '/terms': { title: 'Terms & Conditions | Bazzo', description: 'The terms for ordering, payment, delivery and returns at Bazzo.' },
  '/refund-policy': { title: 'Refund & Return Policy | Bazzo', description: 'Return, replacement and refund rules for products bought from Bazzo.' },
  '/sourcing': { title: 'Our Sourcing - Why Prices Are Low | Bazzo', description: 'How Bazzo sources authentic products and keeps prices honest.' },
  '/marketing': { title: 'Marketing & Sponsorship | Bazzo', description: 'Work with Bazzo: influencer, sponsorship and marketing partnerships.' },
};
const PRIVATE = ['/cart', '/checkout', '/wishlist', '/orders', '/loading'];

function setMeta(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.setAttribute('content', content);
}

export function applyMeta(path: string, meta?: Partial<Meta> & { image?: string; type?: string }) {
  const known = PAGES[path];
  const m: Meta = { ...(known ?? DEFAULT), ...(meta ?? {}) } as Meta;
  const noindex = m.noindex || PRIVATE.includes(path) || path.startsWith('/admin') || (!known && !meta && path !== '/');
  const url = SITE + (path === '/' ? '/' : path);
  document.title = m.title;
  setMeta('meta[name="description"]', 'name', 'description', m.description);
  setMeta('meta[property="og:title"]', 'property', 'og:title', m.title);
  setMeta('meta[property="og:description"]', 'property', 'og:description', m.description);
  setMeta('meta[property="og:url"]', 'property', 'og:url', url);
  setMeta('meta[property="og:type"]', 'property', 'og:type', meta?.type ?? 'website');
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', m.title);
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', m.description);
  if (meta?.image) {
    setMeta('meta[property="og:image"]', 'property', 'og:image', meta.image);
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', meta.image);
  }
  setMeta('meta[name="robots"]', 'name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link); }
  link.href = url;
}
