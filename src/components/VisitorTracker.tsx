import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { FUNCTIONS_URL, supabaseAnonKey } from '../lib/supabase';
import { isMobileDevice, isAdminRoute } from '../lib/utils';
import { STORAGE_KEYS } from '../lib/constants';
import { loadClientInfo } from '../lib/clientInfo';

/**
 * Records a visit once per page (country, city, device) for the admin Visitors page.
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

    // Wait (in the background) for the device + city lookup, then send the visit.
    loadClientInfo()
      .then((info) =>
        fetch(`${FUNCTIONS_URL}/track-visitor`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: supabaseAnonKey },
          body: JSON.stringify({
            referrer: new URLSearchParams(location.search).get('utm_source') || document.referrer,
            device: /iPad|Tablet/i.test(navigator.userAgent) ? 'tablet' : isMobileDevice() ? 'mobile' : 'desktop',
            client_info: info,
          }),
        }),
      )
      .catch(() => {
        // tracking must never break the storefront
      });
  }, [location.pathname, location.search]);

  return null;
}
