# Project memory

## Product intent & audience

- BAZZO — full-featured Bangladesh-focused e-commerce storefront + admin panel
- Bilingual (English/Bangla toggle); Dhaka-timezone countdowns; Khulna-based delivery zones
- 22 pre-seeded Bangladeshi products across categories
- Admin panel at `/admin` for store owner (products, orders, banners, settings, visitor logs)
- ~90% mobile users — mobile-first correctness is a hard priority; user is sensitive to recurring mobile layout bugs

## Brand personality & voice

- Text logo: black `BA`, orange-red `ZZ`, black `O` with orange curve
- Trustworthy local commerce feel; practical, conversion-oriented
- Users respond well to glowing/eye-catching accents, but want them selectively applied, not site-wide

## Visual design & UX direction

- Orange-red accent (from logo); black primary text on light backgrounds
- Scroll-in animations; hero slider (admin-managed banners), scrolling offer strip, category circles
- Flash Deal card with live countdown resetting at midnight Dhaka time
- Product cards with discount %, stock badge, rating; product page with gallery, quantity picker, Add to Cart / Buy Now, wishlist, share, related products
- Shop filters: category, price slider, rating, search, sort
- Cart/Checkout: full editing; free delivery shown as glowing orange "FREE 🚚"
- Payment UI: Cash on Delivery + bKash/Nagad/Rocket (send-money number + TrxID input); payment screenshot upload
  - bKash/Nagad show real brand-style badges (pink bKash, orange-red Nagad), not generic icons
  - COD payment button has a continuously rocking money emoji; selecting COD shows a warning box: "COD only available inside Khulna. Outside Khulna, pay the courier directly or prepay via bKash/Nagad" (bilingual)
- After ordering: no order ID — glowing checkmark "Welcome to the Bazzo Family!" screen with warm bilingual thank-you, glowing Track Order + Continue Shopping buttons
- Glowing-outline "Track Order" button in header (desktop; full-width glowing pill above categories on mobile)
- **Glow rule (updated):** continuously animated glowing outline runs **only on checkout delivery fields** (phone, district, address, note). Everywhere else — footer email box, contact/support form, search boxes, admin fields — uses clean static outlines (no stacked glow, no animation). Footer email box's animated wrapper removed. Price slider gets no fake glow border
- **Mobile overflow (fixed twice):** wide/decorative elements can force min widths. Page locked to screen width; checkout, uploaded filenames, payment section, header search, footer, admin all shrink within viewport
- **Order placement UX:** full-screen white "Placing your order…" overlay with glowing orange circle and rocking 🛒 cart; same cart replaces check-mark on welcome screen
- Admin dashboard: sales chart, low-stock alerts, visitor stats, product editor with live preview, order status buttons, banner manager, store settings, visitor log
- `.input` utility class for form inputs — must be defined in global CSS
- Runtime error recovery screen replaces blank/white screen on load failures or missing config
- Products support a media list; treat as optional with safe fallbacks
- Performance: hero slider loads only first image eagerly, product images decode async, font trimmed to 4 weights; main bundle 338KB (gzip 104KB), accepted

## Decisions, constraints & rationale

- Stack: Vite + React (JSX), Tailwind CSS, Lucide React icons, `@/` path alias → `src/`; no extra UI/icon packages
- Supabase backend (project `oqgnmvgtbtvnsplkzeob`): tables products, banners, settings, orders, subscriptions; publishable key baked into client at build time — no env vars needed
- **Locked deployment plan:** Bolt → GitHub → Supabase → Cloudflare Pages at `bazzo.new.tg`. Never mention Netlify/Vercel; Supabase↔Cloudflare connection pending
- Admin login fixed at DB level (`search_path` for `crypt`/`gen_salt` + missing admin row); credentials `admin@bazzo.com` / `admin123` — user must change password
- **Order flow performance (user-set priority):** order button confirms in ≤0.5s; Telegram notifications may lag 10–30s (sent in background server-side, incl. screenshot)
- **Screenshot uploads compressed client-side** before send (max ~1280px, JPEG)
- Telegram: only new orders notify (not visits); visitor log still records visits
- Four serverless functions; `.env.example` documents bot setup (token + chat ID from @BotFather)
- Store settings admin-editable: bKash/Nagad/Rocket numbers, delivery charges, WhatsApp, Facebook, logo
- Admin order screen no longer shows removed TrxID field
- User shared a Next.js server snippet once — rejected; app is React + Vite, not Next.js
- Mobile overflow fixes are frontend-only, shared layout level (storefront + admin inherit)

## Open questions & assumptions

- User must verify mobile overflow fix live on a real phone; Cloudflare cache may need a refresh
- After Cloudflare deploy, verify products/images/admin login/notifications and the fast-order flow live
- Admin credentials must be changed from default in production
- Publishable (anon) key is safe client-side, but RLS policies should be reviewed, especially admin endpoints
- Order Telegram notifications assume bot token/chat ID configured on Supabase; background sending makes failures less visible — may need retry/monitoring later
- Mobile overflow has recurred once — treat any new wide/decorative element as a potential viewport-breaker; verify on narrow widths
- Go-live checklist: change admin password, sync GitHub → Cloudflare hard refresh, one real phone test order with bKash screenshot (confirm instant confirmation + Telegram ~10–30s), verify then delete test order in admin
- No rate limiting on newsletter/contact forms — acceptable for now; add delay gate if spammed
- Possible future ask: COD policy text/warning may need refinement (courier payment rules outside Khulna are approximate)