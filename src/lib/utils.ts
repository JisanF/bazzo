import { STORAGE_KEYS } from './constants';

export function getStoredLang(): 'en' | 'bn' {
  try {
    return localStorage.getItem(STORAGE_KEYS.language) === 'bn' ? 'bn' : 'en';
  } catch {
    return 'en';
  }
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
