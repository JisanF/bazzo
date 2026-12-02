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
- Scroll-in animations throughout storefront
- Hero slider (admin-managed banners), scrolling offer strip, category circles
- Flash Deal card with live countdown resetting at midnight Dhaka time
- Product cards with discount %, stock badge, rating
- Product page: image gallery, quantity picker, Add to Cart / Buy Now, wishlist, share, related products
- Shop: category filter, price slider, rating filter, search, sort (Newest/Low/High/Popular)
- Cart/Checkout: full cart editing, delivery charge auto-calc (inside vs outside Khulna)
- Payment UI: Cash on Delivery + bKash/Nagad/Rocket with send-money number display and TrxID input
- Track Order: phone-number lookup showing Pending → Confirmed → Shipped → Delivered / Cancelled
- Admin dashboard: sales chart, low-stock alerts, visitor stats, product editor with live preview, order status buttons, banner manager, store settings, visitor log (IP, country+flag, city, device, page)
- `.input` utility class used for form inputs (checkout, contact) — must be defined in global CSS
- Runtime error recovery screen replaces blank/white screen on load failures or missing config

## Decisions, constraints & rationale

- Stack: Vite + React (JSX), Tailwind CSS, Lucide React icons, `@/` path alias → `src/`; no extra UI/icon packages
- Supabase as database backend
- Four serverless functions handle Telegram notifications (page visits + new orders)
- `.env.example` included with step-by-step Telegram bot setup instructions (token + chat ID from @BotFather)
- Admin default credentials: `admin@bazzo.com` / `admin123` (changeable in Settings)
- Store settings are admin-editable: bKash/Nagad/Rocket numbers, delivery charges, WhatsApp, Facebook, logo
- Deployment target: **Netlify** (was Vercel — all Vercel config and tracking package removed)
- Netlify config: `netlify.toml` with build settings + SPA redirect (`/* → /index.html 200`) for client-side routing
- Build must pass type-check; prior type errors fixed in Home section typing, admin dashboard hook import, products-page input
- Production build verified passing after Netlify migration

## Open questions & assumptions

- Telegram bot token and chat ID assumed to be provided via environment variables; notifications won't fire until configured
- Supabase project/credentials assumed provisioned; `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` must be set in Netlify site env vars and redeployed
- Admin credentials should be changed from default in production
- Vercel speed-insights package removed; no Vercel dependencies remain