export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  price: number;
  old_price: number | null;
  discount_percent: number;
  stock: number;
  images: string[];
  featured: boolean;
  bestseller: boolean;
  new_arrival: boolean;
  flash_deal: boolean;
  media_urls?: string[];
  rating: number;
  rating_count: number;
  sold_count?: number;
  created_at: string;
}

export interface CartItem {
  id: string;
  name: string;
  slug: string;
  price: number;
  image: string;
  quantity: number;
  stock: number;
}

export interface OrderFormData {
  phone: string;
  address: string;
  district: string;
  note: string;
  payment_method: 'cod' | 'bkash' | 'nagad';
  screenshot_base64?: string | null;
  screenshot_mime?: string | null;
}

export interface OrderRecord {
  id?: string;
  order_code: string;
  customer_name: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  subtotal: number;
  delivery_charge: number;
  total: number;
  payment_method: string;
  status: OrderStatus;
  created_at: string;
}

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface Banner {
  id: string;
  image_url: string;
  title_en: string;
  subtitle_en: string;
  badge: string;
  cta_link: string;
  sort_order: number;
  active: boolean;
}

export interface StoreSettings {
  store_name: string;
  tagline_en: string;
  bkash_number: string;
  nagad_number: string;
  delivery_inside_khulna: number;
  delivery_outside_khulna: number;
  whatsapp_number: string;
  facebook_link: string;
  logo_url: string;
  telegram_chat_id: string;
  telegram_chat_ids: string;
  telegram_bot_token: string;
  maintenance_mode: boolean;
}

export const CATEGORIES = [
  'Fashion',
  'Cosmetics',
  'Food',
  'Electronics',
  'Home',
  'Beauty',
  'Kids',
  'Grocery',
] as const;

export const DISTRICTS = [
  'Khulna', 'Dhaka', 'Chattogram', 'Sylhet', 'Rajshahi', 'Barishal', 'Rangpur',
  'Mymensingh', 'Cumilla', 'Jashore', 'Bogura', 'Cox\u2019s Bazar', 'Dinajpur', 'Faridpur',
  'Gazipur', 'Kushtia', 'Narayanganj', 'Narsingdi', 'Pabna', 'Tangail', 'Other',
];

/* The database keeps the value 'cancelled'; customers and admin see "Rejected". */
export const statusLabel = (status: string) =>
  status === 'cancelled' ? 'Rejected' : status.charAt(0).toUpperCase() + status.slice(1);

export const ORDER_STATUS_FLOW: OrderStatus[] = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
