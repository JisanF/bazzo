export const dict = {
  // nav / header
  home: 'Home',
  shop: 'Shop',
  about: 'About',
  contact: 'Contact Us',
  contactCta: '📞 Contact Us — we reply fast!',
  faq: 'FAQ',
  privacy: 'Privacy Policy',
  refundPolicy: 'Refund Policy',
  terms: 'Terms & Conditions',
  sourcing: 'Source Of Product',
  marketing: 'Marketing & Sponsorship',
  pickedForYou: '🎯 Picked for You',
  offerTitle: "This Month's MEGA Offer",
  offerLose: 'Use it now — or lose it forever!',
  offerAuto: 'LIVE NOW',
  trackOrder: 'Track Order',
  searchPlaceholder: 'Search products...',
  cart: 'Cart',
  wishlist: 'Wishlist',

  // home
  shopNow: 'Shop Now',
  categories: 'Shop by Category',
  featured: 'Featured Products',
  flashDeal: 'Flash Deal',
  bestSellers: 'Best Sellers',
  newArrivals: 'New Arrivals',
  endsIn: 'Ends in',
  whyBazzo: 'Why Bazzo?',
  testimonials: 'What Customers Say',
  viewAll: 'View All',

  // product
  addToCart: 'Add to Cart',
  buyNow: 'Buy Now',
  outOfStock: 'Out of Stock',
  inStock: 'In Stock',
  related: 'Related Products',
  description: 'Description',
  quantity: 'Quantity',
  share: 'Share',

  // cart / checkout
  cartEmpty: 'Your cart is empty',
  continueShopping: 'Continue Shopping',
  subtotalLabel: 'Subtotal',
  delivery: 'Delivery',
  total: 'Total',
  checkout: 'Checkout',
  proceedCheckout: 'Proceed to Checkout',
  placeOrder: 'Place Order',
  orderPlaced: 'Order placed successfully!',

  // track
  trackTitle: 'Track Your Order',
  trackSubtitle: 'Enter the phone number you ordered with',
  noOrders: 'No orders found for this number',

  // admin
  adminLogin: 'Admin Login',
} as const;

export type TKey = keyof typeof dict;

export function t(key: TKey): string {
  return dict[key];
}

export function categoryName(name: string): string {
  return name;
}
