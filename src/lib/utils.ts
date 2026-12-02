import { STORAGE_KEYS } from './constants';

export function getStoredLang(): 'en' | 'bn' {
  const v = localStorage.getItem(STORAGE_KEYS.language);
  return v === 'bn' ? 'bn' : 'en';
}

export function getStoredCart<T>(): T[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.cart) || '[]');
  } catch {
    return [];
  }
}

export function getStoredWishlist(): string[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.wishlist) || '[]');
  } catch {
    return [];
  }
}

export function isMobileDevice(): boolean {
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

export function isAdminRoute(): boolean {
  return window.location.pathname.startsWith('/admin');
}
