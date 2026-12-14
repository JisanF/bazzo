# Project memory

## Product intent & audience

- BAZZO — Bangladesh-focused e-commerce storefront + admin panel
- Bilingual (English/Bangla toggle); Dhaka-timezone countdowns; Khulna-based delivery zones
- 22 pre-seeded Bangladeshi products across categories
- Admin panel at `/admin` for store owner (products, orders, banners, settings, visitor logs)
- ~90% mobile users — mobile-first correctness is a hard priority; user is sensitive to recurring mobile layout bugs
- User prefers a simple, uncluttered storefront — cut promotional/gimmick features (spin wheel, fake order popups) and removed decorative homepage sections

## Brand personality & voice

- Text logo: black `BA`, orange-red `ZZ`, black `O` with orange curve
- Trustworthy local commerce feel; practical, conversion-oriented
- Glowing accents are a signature user preference — now applied broadly (see glow rules below)

## Visual design & UX direction

- Orange-red accent (from logo); black primary text on light backgrounds
- Scroll-in animations; hero slider (admin-managed banners), Flash Deal with live countdown (midnight Dhaka reset)
- **Homepage flow (simplified):** hero slider → Flash Deal → Best Sellers → New Arrivals → Why Bazzo → reviews. Featured/Most Choice/Picked-for-You sections, spin wheel, and fake order popup all removed. Smart related-products row kept on product page
- **Categories:** hidden by default behind a "Categories ▾" pill that slides them open/closed
- Product cards with discount %, stock badge, rating; product page with gallery, quantity picker, wishlist, share
- Shop filters: category, price slider, rating, search, sort
- Cart/Checkout: free delivery shown as glowing orange "FREE 🚚"
- Payment UI: Cash on Delivery + bKash/Nagad/Rocket (send-money number + TrxID input); payment screenshot upload; real brand-style badges (pink bKash, orange-red Nagad)
  - COD button has rocking money emoji; COD warning box (bilingual): only inside Khulna, else pay courier or prepay
- After ordering: glowing checkmark "Welcome to the Bazzo Family!" screen with warm bilingual thank-you, glowing Track Order + Continue Shopping buttons
- Glowing-outline "Track Order" button in header (desktop; full-width pill above categories on mobile)
- **GlowButton component (`@/`):** user added it to checkout's Order Now button and asked to spread it "wherever possible." Now applied to all main CTAs:
  - Product page: Add to Cart (orange glow, "Added!" confirmation) + Buy Now (green glow). Add to Cart had vanished during a GitHub sync — restored as glow button
  - Cart: Proceed to Checkout; Checkout success/empty states: Continue Shopping
  - Homepage: hero "Shop Now" on every banner slide (navigates via router hook)
  - Contact: Send Message; Track Order: find button (blue glow) + small layout fix to prevent Android overflow
  - Empty cart/wishlist: Continue Shopping
  - **Glow interaction rule:** buttons shown repeatedly while scrolling (hero, cart-empty, continue-shopping) glow on hover/touch only, not looping — keeps phones fast after lag fixes
  - Small secondary buttons (e.g. Copy Number) intentionally kept normal
- **Glow rule (fields):** continuously animated glowing outline only on checkout delivery fields (phone, district, address, note). Everything else (footer email, contact form, search, admin) uses clean static outlines
- **Mobile overflow (fixed twice):** page locked to screen width; checkout, filenames, payment section, header search, footer, admin all shrink within viewport. Treat any new wide/decorative element as a potential viewport-breaker
- **Order placement UX:** full-screen "Placing your order…" overlay with glowing orange circle and rocking 🛒; same cart on welcome screen
- **Checkout order summary:** customers edit items inline — quantity +/− buttons and trash-icon delete, totals update instantly
- Admin dashboard: sales chart, low-stock alerts, visitor stats, product editor with live preview, order status buttons, banner manager, store settings, visitor log
- **Admin mobile nav (fixed):** replaced decorative hamburger with dropdown — top bar shows current section name with arrow, opens menu of all six sections
- `.input` utility class for form inputs — defined in global CSS
- Runtime error recovery screen replaces blank/white screen on load failures
- Product media list optional with safe fallbacks
- Performance: hero slider loads only first image eagerly, product images decode async, font trimmed to 4 weights; main bundle 338KB (gzip 104KB), accepted

## Decisions, constraints & rationale

- Stack: Vite + React (JSX), Tailwind CSS, Lucide React icons, `@/` path alias → `src/`; no extra UI/icon packages (see `.bolt/prompt` for standing tooling rules)
- Supabase backend (project `oqgnmvgtbtvnsplkzeob`): tables products, banners, settings, orders, subscriptions; publishable key baked into client at build time
- **Locked deployment plan:** Bolt → GitHub → Supabase → Cloudflare Pages at `bazzo.new.tg`. Never mention Netlify/Vercel; Supabase↔Cloudflare connection pending
- Admin login fixed at DB level (`search_path` for `crypt`/`gen_salt` + missing admin row); credentials must be changed from defaults before production — see secure storage note
- **Order flow performance (user priority):** order button confirms ≤0.5s; Telegram notifications may lag 10–30s (background server-side, incl. screenshot)
- Screenshot uploads compressed client-side (max ~1280px, JPEG)
- Telegram: only new orders notify; visitor log still records visits
- Four serverless functions; `.env.example` documents bot setup
- Store settings admin-editable: bKash/Nagad/Rocket numbers, delivery charges, WhatsApp, Facebook, logo
- User shared a Next.js snippet once — rejected; app is React + Vite, not Next.js
- Mobile overflow fixes are frontend-only, shared layout level (storefront + admin inherit)
- Removed features (spin wheel, order popup) had their files and background service fully deleted — do not reintroduce
- Files changed during glow-button pass may need re-verification against GitHub sync state (one button had previously been lost in sync)

## Open questions & assumptions

- Verify mobile overflow fix on a real phone; Cloudflare cache may need refresh
- After deploy: verify products/images/admin login/notifications and fast-order flow live
- Admin credentials must be changed from default
- Review RLS policies, especially admin endpoints (anon key is safe client-side but RLS matters)
- Telegram background sending makes failures invisible — may need retry/monitoring
- Go-live checklist: change admin password, sync GitHub → Cloudflare hard refresh, one real phone test order with bKash screenshot (instant confirmation + Telegram ~10–30s), then delete test order in admin
- No rate limiting on newsletter/contact forms — acceptable for now; add delay gate if spammed
- Possible: user may later ask to remove related-products row too; COD policy text (courier rules outside Khulna) may need refinement
- Confirm glow buttons behave well on low-end phones after deployment (hover/touch variant chosen to protect performance)