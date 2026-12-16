import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { getStoredCart, getStoredWishlist } from '../lib/utils';
import { STORAGE_KEYS } from '../lib/constants';
import { t, categoryName, type TKey } from '../lib/i18n';
import type { CartItem, Product } from '../lib/types';
import { DEFAULT_SETTINGS } from '../lib/constants';
import type { StoreSettings } from '../lib/types';
import { supabase } from '../lib/supabase';

export interface AccountUser {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
}

interface StoreContextShape {
  tr: (key: TKey) => string;
  cat: (name: string) => string;
  account: AccountUser | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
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

function userFromSession(user: {
  id?: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
} | null): AccountUser | null {
  if (!user?.id) return null;
  const meta = user.user_metadata ?? {};
  const name = String(meta.full_name || meta.name || user.email || 'Shopper').trim();
  return {
    id: user.id,
    name,
    email: user.email ?? '',
    avatarUrl: String(meta.avatar_url || meta.picture || ''),
  };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => getStoredCart());
  const [wishlist, setWishlist] = useState<string[]>(() => getStoredWishlist());
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [account, setAccount] = useState<AccountUser | null>(null);

  useEffect(() => {
    supabase
      .from('settings')
      .select('store_name,tagline_en,bkash_number,nagad_number,delivery_inside_khulna,delivery_outside_khulna,whatsapp_number,facebook_link,logo_url,maintenance_mode')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setSettings({ ...DEFAULT_SETTINGS, ...data });
      });
  }, []);

  useEffect(() => {
    let cancelled = false;
    supabase.auth.getSession().then(({ data }) => {
      if (!cancelled) setAccount(userFromSession(data.session?.user ?? null));
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      void Promise.resolve().then(() => {
        if (!cancelled) setAccount(userFromSession(session?.user ?? null));
      });
    });
    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
  }, [wishlist]);

  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google' });
    if (error) throw error;
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setAccount(null);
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
        tr: (key: TKey) => t(key),
        cat: (name: string) => categoryName(name),
        account, signInWithGoogle, signOut,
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
