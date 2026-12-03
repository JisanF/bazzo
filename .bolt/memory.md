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
- Shop filters: category, price slider, rating, search, sort
- Cart/Checkout: full editing, delivery charge auto-calc (inside vs outside Khulna)
- Payment UI: Cash on Delivery + bKash/Nagad/Rocket (send-money number + TrxID input)
- Track Order: phone-number lookup showing Pending → Confirmed → Shipped → Delivered / Cancelled
- Admin dashboard: sales chart, low-stock alerts, visitor stats, product editor with live preview, order status buttons, banner manager, store settings, visitor log
- `.input` utility class for form inputs — must be defined in global CSS
- Runtime error recovery screen replaces blank/white screen on load failures or missing config

## Decisions, constraints & rationale

- Stack: Vite + React (JSX), Tailwind CSS, Lucide React icons, `@/` path alias → `src/`; no extra UI/icon packages
- Supabase backend (project `oqgnmvgtbtvnsplkzeob`): tables products, banners, settings, orders, subscriptions; publishable key baked into the client at build time — **no environment variables required on any host**
- **Locked deployment plan (user confirmed):** build in Bolt → source on GitHub → database Supabase → hosting on Cloudflare Pages at domain `bazzo.new.tg`. Do not reintroduce or mention Netlify/Vercel; all Netlify/Vercel files were purged and a Cloudflare Pages config (`npm run build` → `dist`) added
- **Admin login bug (2-day issue) fixed:** root cause was the DB login check not resolving the password-hash helper (missing `search_path` for `crypt`/`gen_salt`) plus a missing admin row — not the Supabase connection. Fixed and verified at DB level
- Admin credentials: `admin@bazzo.com` / `admin123` — user must change password in Admin → Settings
- Four serverless functions handle Telegram notifications (page visits + new orders); `.env.example` documents bot setup (token + chat ID from @BotFather)
- Store settings admin-editable: bKash/Nagad/Rocket numbers, delivery charges, WhatsApp, Facebook, logo
- Admin order screen no longer shows the removed TrxID field
- User shared a Next.js server snippet once — rejected; app is React + Vite, not Next.js

## Open questions & assumptions

- Telegram notifications won't fire until bot token/chat ID env vars are configured (Supabase side, not Cloudflare)
- After Cloudflare deploy, verify products/images/admin login/notifications all work live (build passed locally)
- Admin credentials must be changed from default in production
- Publishable (anon) key is safe client-side, but RLS policies should be reviewed, especially for admin endpoints