export type Lang = 'en' | 'bn';

const dict = {
  // nav / header
  home: { en: 'Home', bn: 'হোম' },
  shop: { en: 'Shop', bn: 'শপ' },
  about: { en: 'About us', bn: 'আমাদের সম্পর্কে' },
  contact: { en: 'Contact Us', bn: 'যোগাযোগ করুন' },
  contactCta: { en: '📞 Contact Us — we reply fast!', bn: '📞 যোগাযোগ করুন — দ্রুত উত্তর পাবেন!' },
  faq: { en: 'FAQ', bn: 'সাধারণ প্রশ্ন' },
  privacy: { en: 'Privacy Policy', bn: 'গোপনীয়তা নীতি' },
  refundPolicy: { en: 'Refund Policy', bn: 'রিফান্ড পলিসি' },
  terms: { en: 'Terms & Conditions', bn: 'শর্তাবলী' },
  sourcing: { en: 'Source Of Product', bn: 'পণ্যের উৎস' },
  marketing: { en: 'Marketing & Sponsorship', bn: 'মার্কেটিং ও স্পনসরশিপ' },
  pickedForYou: { en: '🎯 Picked for You', bn: '🎯 আপনার জন্য বাছাই' },
  offerTitle: { en: "This Month's MEGA Offer", bn: 'এই মাসের মেগা অফার' },
  offerLose: { en: 'Use it now — or lose it forever!', bn: 'এখনই ব্যবহার করুন — নাহলে মিস!' },
  offerAuto: { en: 'LIVE NOW', bn: 'এখন চলছে' },
  trackOrder: { en: 'Track Order', bn: 'অর্ডার ট্র্যাক' },
  searchPlaceholder: { en: 'Search products...', bn: 'প্রোডাক্ট খুঁজুন...' },
  cart: { en: 'Cart', bn: 'কার্ট' },
  wishlist: { en: 'Wishlist', bn: 'উইশলিস্ট' },

  // home
  shopNow: { en: 'Shop Now', bn: 'কিনুন এখনই' },
  categories: { en: 'Shop by Category', bn: 'ক্যাটাগরি অনুযায়ী কিনুন' },
  featured: { en: 'Featured Products', bn: 'ফিচার্ড প্রোডাক্ট' },
  flashDeal: { en: 'Flash Deal', bn: 'ফ্ল্যাশ ডিল' },
  bestSellers: { en: 'Best Sellers', bn: 'বেস্ট সেলার' },
  newArrivals: { en: 'New Arrivals', bn: 'নতুন এসেছে' },
  endsIn: { en: 'Ends in', bn: 'শেষ হবে' },
  whyBazzo: { en: 'Why Bazzo?', bn: 'কেন ব্যাজো?' },
  testimonials: { en: 'What Customers Say', bn: 'গ্রাহকদের মতামত' },
  viewAll: { en: 'View All', bn: 'সব দেখুন' },

  // product
  addToCart: { en: 'Add to Cart', bn: 'কার্টে যোগ করুন' },
  buyNow: { en: 'Buy Now', bn: 'এখনই কিনুন' },
  outOfStock: { en: 'Out of Stock', bn: 'স্টক নেই' },
  inStock: { en: 'In Stock', bn: 'স্টকে আছে' },
  related: { en: 'Related Products', bn: 'সম্পর্কিত প্রোডাক্ট' },
  description: { en: 'Description', bn: 'বিবরণ' },
  quantity: { en: 'Quantity', bn: 'পরিমাণ' },
  share: { en: 'Share', bn: 'শেয়ার' },

  // cart / checkout
  cartEmpty: { en: 'Your cart is empty', bn: 'আপনার কার্ট খালি' },
  continueShopping: { en: 'Continue Shopping', bn: 'কেনাকাটা চালিয়ে যান' },
  subtotalLabel: { en: 'Subtotal', bn: 'সাবটোটাল' },
  delivery: { en: 'Delivery', bn: 'ডেলিভারি' },
  total: { en: 'Total', bn: 'মোট' },
  checkout: { en: 'Checkout', bn: 'চেকআউট' },
  proceedCheckout: { en: 'Proceed to Checkout', bn: 'চেকআউট করুন' },
  placeOrder: { en: 'Place Order', bn: 'অর্ডার করুন' },
  orderPlaced: { en: 'Order placed successfully!', bn: 'অর্ডার সফল হয়েছে!' },

  // track
  trackTitle: { en: 'Track Your Order', bn: 'অর্ডার ট্র্যাক করুন' },
  trackSubtitle: { en: 'Enter the phone number you ordered with', bn: 'যে নম্বরে অর্ডার করেছেন সেটি দিন' },
  noOrders: { en: 'No orders found for this number', bn: 'এই নম্বরে কোনো অর্ডার পাওয়া যায়নি' },

  // admin
  adminLogin: { en: 'Admin Login', bn: 'অ্যাডমিন লগইন' },
} as const;

export type TKey = keyof typeof dict;

export function t(key: TKey, lang: Lang): string {
  return dict[key][lang];
}

const categoryMap: Record<string, { en: string; bn: string }> = {
  Fashion: { en: 'Fashion', bn: 'ফ্যাশন' },
  Cosmetics: { en: 'Cosmetics', bn: 'কসমেটিক্স' },
  Food: { en: 'Food', bn: 'খাবার' },
  Electronics: { en: 'Electronics', bn: 'ইলেকট্রনিক্স' },
  Home: { en: 'Home', bn: 'হোম' },
  Beauty: { en: 'Beauty', bn: 'বিউটি' },
  Kids: { en: 'Kids', bn: 'কিডস' },
  Grocery: { en: 'Grocery', bn: 'গ্রোসারি' },
};

export function categoryName(name: string, lang: Lang): string {
  return categoryMap[name]?.[lang] ?? name;
}
