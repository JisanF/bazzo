# Project memory

## Product intent & audience

- BAZZO — full-featured Bangladesh-focused e-commerce storefront + admin panel
- Bilingual (English/Bangla toggle); Dhaka-timezone countdowns; Khulna-based delivery zones
- 22 pre-seeded Bangladeshi products across categories
- Admin panel at `/admin` for store owner (products, orders, banners, settings, visitor logs)
- ~90% of users are on mobile phones — mobile-first correctness is a hard priority; user is highly sensitive to recurring mobile layout bugs

## Brand personality & voice

- Text logo: black `BA`, orange-red `ZZ`, black `O` with orange curve
- Trustworthy local commerce feel; practical, conversion-oriented
- Users respond well to glowing/eye-catching accents on CTAs and promos

## Visual design & UX direction

- Orange-red accent (from logo); black primary text on light backgrounds
- Scroll-in animations; hero slider (admin-managed banners), scrolling offer strip, category circles
- Flash Deal card with live countdown resetting at midnight Dhaka time
- Product cards with discount %, stock badge, rating; product page with gallery, quantity picker, Add to Cart / Buy Now, wishlist, share, related products
- Shop filters: category, price slider, rating, search, sort
- Cart/Checkout: full editing; no delivery charges — always free delivery shown as glowing orange "FREE 🚚"
- Payment UI: Cash on Delivery + bKash/Nagad/Rocket (send-money number + TrxID input)
- After ordering: no order ID shown — glowing checkmark "Welcome to the Bazzo Family!" screen with warm bilingual thank-you, glowing Track Order + Continue Shopping buttons
- Glowing-outline "Track Order" button in header (desktop header; full-width glowing pill above categories on mobile)
- **Mobile overflow (fixed twice):** root cause was wide/decorative elements forcing min widths. Page is locked to screen width; latest fixes forced checkout grid/CTA, uploaded filenames, payment section, order summary, sticky button, header search, footer email box, and admin content to shrink within viewport. Header search glow must render only ONE outline (duplicate-outline bug previously fixed) — avoid applying glow rules that stack on inputs
- Admin dashboard: sales chart, low-stock alerts, visitor stats, product editor with live preview, order status buttons, banner manager, store settings, visitor log
- `.input` utility class for form inputs — must be defined in global CSS
- Runtime error recovery screen replaces blank/white screen on load failures or missing config
- Products support a media list; fallback catalog products omit it — field must be treated as optional with safe fallbacks in product renderers

## Decisions, constraints & rationale

- Stack: Vite + React (JSX), Tailwind CSS, Lucide React icons, `@/` path alias → `src/`; no extra UI/icon packages
- Supabase backend (project `oqgnmvgtbtvnsplkzeob`): tables products, banners, settings, orders, subscriptions; publishable key baked into the client at build time — **no environment variables required on any host**
- **Locked deployment plan:** Bolt → GitHub → Supabase → Cloudflare Pages at `bazzo.new.tg`. Do not mention Netlify/Vercel; Supabase↔Cloudflare connection still pending
- **Admin login bug fixed at DB level** (`search_path` for `crypt`/`gen_salt` + missing admin row). Live login depends on Supabase service responding; credentials: `admin@bazzo.com` / `admin123` — user must change password
- **Telegram notifications:** visits no longer notify (removed per user request); only new orders send Telegram notifications. Visitor log in admin still records visits
- Four serverless functions exist; `.env.example` documents bot setup (token + chat ID from @BotFather)
- Store settings admin-editable: bKash/Nagad/Rocket numbers, delivery charges, WhatsApp, Facebook, logo
- Admin order screen no longer shows the removed TrxID field
- User shared a Next.js server snippet once — rejected; app is React + Vite, not Next.js
- Mobile overflow fixes are frontend-only, shared layout level so storefront and admin both inherit them; type-check and production build pass after fixes

## Open questions & assumptions

- User must verify mobile overflow fix live on a real phone (no live mobile browser available in dev environment); Cloudflare cache may require a refresh
- After Cloudflare deploy, verify products/images/admin login/notifications all work live
- Admin credentials must be changed from default in production
- Publishable (anon) key is safe client-side, but RLS policies should be reviewed, especially for admin endpoints
- Order-related Telegram notifications assume bot token/chat ID env vars are configured (Supabase side)
- Mobile overflow has recurred once already — treat any new wide/decorative element as a potential viewport-breaker and verify on narrow widths before shipping