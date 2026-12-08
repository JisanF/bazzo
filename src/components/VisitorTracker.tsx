import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { FUNCTIONS_URL, supabaseAnonKey } from '../lib/supabase';
import { isMobileDevice, isAdminRoute } from '../lib/utils';
import { STORAGE_KEYS } from '../lib/constants';

/**
 * Fires a visit record (and Telegram notification) once per page.
 * Skips /admin routes and repeated navigations to the same page.
 */
export function VisitorTracker() {
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname + location.search;
    if (isAdminRoute()) return;

    const last = sessionStorage.getItem(STORAGE_KEYS.lastTrackedPath);
    if (last === path) return;
    sessionStorage.setItem(STORAGE_KEYS.lastTrackedPath, path);

    fetch(`${FUNCTIONS_URL}/track-visitor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: supabaseAnonKey },
      body: JSON.stringify({
        referrer: new URLSearchParams(location.search).get('utm_source') || document.referrer,
        device: /iPad|Tablet/i.test(navigator.userAgent) ? 'tablet' : isMobileDevice() ? 'mobile' : 'desktop',
      }),
    }).catch(() => {
      // tracking must never break the storefront
    });
  }, [location.pathname, location.search]);

  return null;
}
