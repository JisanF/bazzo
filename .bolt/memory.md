# Project memory

## Product intent & audience

- BAZZO — a full-featured Bangladesh-focused e-commerce storefront + admin panel
- Bilingual (English/Bangla toggle); Dhaka-time-zone countdowns; Khulna-based delivery zones
- 22 pre-seeded Bangladeshi products across categories
- Admin panel at `/admin` for store owner (products, orders, banners, settings, visitor logs)

## Brand personality & voice

- Text logo: black `BA`, orange-red `ZZ`, black `O` with orange curve
- Trustworthy local commerce feel; practical, conversion-oriented

## Visual design & UX direction

- Orange-red accent (from logo); black primary text on light backgrounds
- Scroll-in animations; hero slider (admin-managed banners), scrolling offer strip, category circles
- Flash Deal card with live countdown resetting at midnight Dhaka time
- Product cards with discount %, stock badge, rating; product page with gallery, quantity picker, Add to Cart / Buy Now, wishlist, share, related products
- Shop filters: category, price slider, rating, search, sort (Newest/Low/High/Popular)
- Cart/Checkout: full editing, delivery charge auto-calc (inside vs outside Khulna)
- Payment UI: Cash on Delivery + bKash/Nagad/Rocket (send-money number + TrxID input)
- Track Order: phone-number lookup showing Pending → Confirmed → Shipped → Delivered / Cancelled
- Admin dashboard: sales chart, low-stock alerts, visitor stats, product editor with live preview, order status buttons, banner manager, store settings, visitor log (IP, country+flag, city, device, page)
- `.input` utility class for form inputs — must be defined in global CSS
- Runtime error recovery screen replaces blank/white screen on load failures or missing config

## Decisions, constraints & rationale

- Stack: Vite + React (JSX), Tailwind CSS, Lucide React icons, `@/` path alias → `src/`; no extra UI/icon packages
- Supabase as database backend — **project connected and verified**: URL `https://oqgnmvgtbtvnsplkzeob.supabase.co` with provided publishable key; existing tables confirmed (products, banners, settings, orders, subscriptions)
- Production build passes with the live Supabase connection
- Four serverless functions handle Telegram notifications (page visits + new orders); `.env.example` documents bot setup (token + chat ID from @BotFather)
- Admin default credentials: `admin@bazzo.com` / `admin123` (changeable in Settings)
- Store settings admin-editable: bKash/Nagad/Rocket numbers, delivery charges, WhatsApp, Facebook, logo
- Deployment target: **Cloudflare Pages** with the custom domain `bazzo.new.tg`; GitHub stores the source and Supabase provides the database and edge functions
- User shared a Next.js server snippet at one point — rejected; app is React + Vite, not Next.js

## Open questions & assumptions

- Telegram notifications won't fire until bot token/chat ID env vars are configured
- Cloudflare Pages should build with `npm run build` and publish the `dist` directory; the Supabase client includes the supplied public project connection for preview and deployment consistency
- Admin credentials should be changed from default in production
- Publishable (anon) key is safe client-side, but RLS policies should be reviewed, especially for the admin panel