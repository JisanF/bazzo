import type { StoreSettings } from './types';

export const DEFAULT_SETTINGS: StoreSettings = {
  store_name: 'Bazzo',
  tagline_en: 'Everything, in one place.',
  tagline_bn: 'সবকিছু, এক জায়গায়।',
  bkash_number: '+8801344224546',
  nagad_number: '+8801344224546',
  rocket_number: '+8801344224546',
  delivery_inside_khulna: 60,
  delivery_outside_khulna: 120,
  whatsapp_number: '8801344224546',
  facebook_link: 'https://www.facebook.com/bazzobd',
  logo_url: '/BAZZO.png',
  telegram_chat_id: '',
  telegram_chat_ids: '',
  telegram_bot_token: '',
};

export const FALLBACK_PRODUCTS = [
  { slug: 'sony-wh-1000xm5', category: 'Electronics' },
  { slug: 'samsung-galaxy-a54', category: 'Electronics' },
  { slug: 'walton-43-smart-tv', category: 'Electronics' },
  { slug: 'mini-bluetooth-speaker', category: 'Electronics' },
  { slug: 'aarong-panjabi-off-white', category: 'Fashion' },
  { slug: 'leather-wallet-men', category: 'Fashion' },
  { slug: 'georgette-saree', category: 'Fashion' },
  { slug: 'classic-white-sneakers', category: 'Fashion' },
  { slug: 'maybelline-fit-me-foundation', category: 'Cosmetics' },
  { slug: 'himalaya-neem-face-wash', category: 'Beauty' },
  { slug: 'lux-soap-pack-4', category: 'Beauty' },
  { slug: 'cetaphil-lotion-200ml', category: 'Beauty' },
  { slug: 'miniket-rice-5kg', category: 'Grocery' },
  { slug: 'fresh-soyabean-oil-5l', category: 'Grocery' },
  { slug: 'teer-chatim-tea-400g', category: 'Grocery' },
  { slug: 'nido-milk-powder-1kg', category: 'Food' },
  { slug: 'danish-cookie-tin', category: 'Food' },
  { slug: 'pran-mango-chutney', category: 'Food' },
  { slug: 'nonstick-cookware-set-5', category: 'Home' },
  { slug: 'cotton-bed-sheet-queen', category: 'Home' },
  { slug: 'kids-building-blocks-100', category: 'Kids' },
  { slug: 'kids-cartoon-backpack', category: 'Kids' },
];

export const STORAGE_KEYS = {
  cart: 'bazzo_cart',
  wishlist: 'bazzo_wishlist',
  language: 'bazzo_lang',
  adminToken: 'bazzo_admin_token',
  adminEmail: 'bazzo_admin_email',
  lastTrackedPath: 'bazzo_last_tracked_path',
};

export function formatTaka(amount: number): string {
  return `\u09F3${amount.toLocaleString('en-BD')}`;
}

export function computeDiscount(price: number, oldPrice: number | null): number {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}
