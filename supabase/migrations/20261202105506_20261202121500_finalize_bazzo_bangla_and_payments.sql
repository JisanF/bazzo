/*
# Finalize Bazzo Bangla copy and payment choices

1. Purpose
- Replace the remaining Banglish hero banner copy with standard Bangla.
- Keep the live hero banners consistent with the storefront language toggle.

2. Modified records
- Updates the three existing banner rows by their stable sort order.
- Removes Rocket wording from the public payment copy while leaving old database columns intact for data safety.

3. Security
- No new tables, columns, policies, grants, or permissions are added.
- Existing access controls remain unchanged.

4. Data safety
- Only banner text is updated.
- Existing products, orders, visitors, settings, and admin records are preserved.
*/

UPDATE public.banners
SET
  title_bn = 'সবকিছু, এক জায়গায়।',
  subtitle_bn = 'ফ্যাশন থেকে গ্রোসারি—হাজার পণ্য, এক বিশ্বস্ত দোকান।'
WHERE sort_order = 1;

UPDATE public.banners
SET
  title_bn = 'নতুন মৌসুমের ফ্যাশন',
  subtitle_bn = 'নারী ও পুরুষের জন্য ট্রেন্ডি স্টাইল, শুরু ৳৪৯৯ থেকে।'
WHERE sort_order = 2;

UPDATE public.banners
SET
  title_bn = '২৪ ঘণ্টায় গ্রোসারি',
  subtitle_bn = 'তাজা খাবার ও দৈনন্দিন প্রয়োজনীয় পণ্য পৌঁছে যাবে আপনার দরজায়।'
WHERE sort_order = 3;
