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
- Payment UI: Cash on Delivery + bKash/Nagad/Rocket (send-money number + TrxID input); payment screenshot upload
- After ordering: no order ID shown — glowing checkmark "Welcome to the Bazzo Family!" screen with warm bilingual thank-you, glowing Track Order + Continue Shopping buttons
- Glowing-outline "Track Order" button in header (desktop; full-width glowing pill above categories on mobile)
- **Glow rule:** one outline only — inputs nested inside bordered pills (shop search/sort, track-order search, admin search pills, admin nav select, footer email box) must not inherit stacked glow; price slider gets no fake glow border. Checkout/contact fields keep full glow
- **Mobile overflow (fixed twice):** root cause was wide/decorative elements forcing min widths. Page locked to screen width; checkout grid/CTA, uploaded filenames, payment section, order summary, sticky button, header search, footer email box, admin content all shrink within viewport
- **Order placement UX:** full-screen white "Placing your order…" overlay with glowing orange circle and rocking 🛒 cart (button can't be double-tapped); same cart replaces check-mark on welcome screen
- Admin dashboard: sales chart, low-stock alerts, visitor stats, product editor with live preview, order status buttons, banner manager, store settings, visitor log
- `.input` utility class for form inputs — must be defined in global CSS
- Runtime error recovery screen replaces blank/white screen on load failures or missing config
- Products support a media list; treat as optional with safe fallbacks in product renderers
- Performance: hero slider loads only first image eagerly (rest lazy), product images decode async, font trimmed to 4 used weights; main bundle 338KB (gzip 104KB), accepted as-is

## Decisions, constraints & rationale

- Stack: Vite + React (JSX), Tailwind CSS, Lucide React icons, `@/` path alias → `src/`; no extra UI/icon packages
- Supabase backend (project `oqgnmvgtbtvnsplkzeob`): tables products, banners, settings, orders, subscriptions; publishable key baked into client at build time — no env vars required on any host
- **Locked deployment plan:** Bolt → GitHub → Supabase → Cloudflare Pages at `bazzo.new.tg`. Never mention Netlify/Vercel; Supabase↔Cloudflare connection still pending
- Admin login fixed at DB level (`search_path` for `crypt`/`gen_salt` + missing admin row); credentials `admin@bazzo.com` / `admin123` — user must change password
- **Order flow performance (user-set priority):** order button must confirm in ≤0.5s; Telegram notifications may lag 10–30s. Order function saves order and replies immediately, sending Telegram (incl. screenshot) in background server-side
- **Screenshot uploads compressed client-side** before send (max ~1280px, JPEG) to remove lag/glitch on phones
- Telegram: visits no longer notify; only new orders notify. Visitor log still records visits
- Four serverless functions; `.env.example` documents bot setup (token + chat ID from @BotFather)
- Store settings admin-editable: bKash/Nagad/Rocket numbers, delivery charges, WhatsApp, Facebook, logo
- Admin order screen no longer shows removed TrxID field
- User shared a Next.js server snippet once — rejected; app is React + Vite, not Next.js
- Mobile overflow fixes are frontend-only, shared layout level so storefront and admin both inherit them

## Open questions & assumptions

- User must verify mobile overflow fix live on a real phone (no live mobile browser in dev); Cloudflare cache may need a refresh
- After Cloudflare deploy, verify products/images/admin login/notifications and the fast-order flow work live
- Admin credentials must be changed from default in production
- Publishable (anon) key is safe client-side, but RLS policies should be reviewed, especially for admin endpoints
- Order Telegram notifications assume bot token/chat ID configured on Supabase side; background sending means failures are less visible — may need retry/monitoring later
- Mobile overflow has recurred once already — treat any new wide/decorative element as a potential viewport-breaker and verify on narrow widths before shipping
- Go-live checklist: change admin password, sync GitHub → Cloudflare hard refresh, one real phone test order with bKash screenshot (confirm instant confirmation + Telegram ~10–30s), verify then delete test order in admin
- No rate limiting on newsletter/contact forms — acceptable for now; add delay gate if spammed