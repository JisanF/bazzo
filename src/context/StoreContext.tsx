import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { getStoredLang, getStoredCart, getStoredWishlist } from '../lib/utils';
import { STORAGE_KEYS } from '../lib/constants';
import { t, categoryName, type Lang, type TKey } from '../lib/i18n';
import type { CartItem, Product } from '../lib/types';
import { DEFAULT_SETTINGS } from '../lib/constants';
import type { StoreSettings } from '../lib/types';
import { supabase } from '../lib/supabase';

interface StoreContextShape {
  lang: Lang;
  setLang: (l: Lang) => void;
  tr: (key: TKey) => string;
  cat: (name: string) => string;
  cart: CartItem[];
  addToCart: (p: Product, qty?: number) => void;
  updateQty: (id: string, qty: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  cartCount: number;
  wishlist: string[];
  toggleWishlist: (id: string) => void;
  settings: StoreSettings;
  deliveryCharge: (district: string) => number;
}

const StoreContext = createContext<StoreContextShape | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => getStoredLang());
  const [cart, setCart] = useState<CartItem[]>(() => getStoredCart());
  const [wishlist, setWishlist] = useState<string[]>(() => getStoredWishlist());
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    supabase
      .from('settings')
      .select('store_name,tagline_en,tagline_bn,bkash_number,nagad_number,delivery_inside_khulna,delivery_outside_khulna,whatsapp_number,facebook_link,logo_url,maintenance_mode')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setSettings({ ...DEFAULT_SETTINGS, ...data });
      });
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
  }, [wishlist]);

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem(STORAGE_KEYS.language, l);
    document.documentElement.lang = l === 'bn' ? 'bn' : 'en';
  };

  const addToCart = (p: Product, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === p.id);
      if (existing) {
        return prev.map((i) =>
          i.id === p.id ? { ...i, quantity: Math.min(i.stock, i.quantity + qty) } : i
        );
      }
      return [
        ...prev,
        {
          id: p.id, name: p.name, slug: p.slug, price: p.price,
          image: p.images[0] || '', quantity: qty, stock: p.stock,
        },
      ];
    });
  };

  const updateQty = (id: string, qty: number) => {
    setCart((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantity: Math.max(1, Math.min(i.stock || 99, qty)) } : i))
    );
  };

  const removeFromCart = (id: string) => setCart((prev) => prev.filter((i) => i.id !== id));
  const clearCart = () => setCart([]);

  const toggleWishlist = (id: string) =>
    setWishlist((prev) => (prev.includes(id) ? prev.filter((w) => w !== id) : [...prev, id]));

  const deliveryCharge = (district: string) =>
    district === 'Khulna' ? settings.delivery_inside_khulna : settings.delivery_outside_khulna;

  return (
    <StoreContext.Provider
      value={{
        lang, setLang,
        tr: (key: TKey) => t(key, lang),
        cat: (name: string) => categoryName(name, lang),
        cart, addToCart, updateQty, removeFromCart, clearCart,
        cartCount: cart.reduce((s, i) => s + i.quantity, 0),
        wishlist, toggleWishlist, settings, deliveryCharge,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextShape {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
