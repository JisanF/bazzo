import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { FUNCTIONS_URL, supabaseAnonKey } from '../lib/supabase';
import { isMobileDevice, isAdminRoute } from '../lib/utils';
import { loadClientInfo } from '../lib/clientInfo';

const VISIT_DAY_KEY = 'bazzo_visit_day';

/** Today's date in Dhaka, e.g. "2026-12-20". */
function dhakaToday(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
}

/**
 * Counts each person once per day, on the first page they open (home page, a product link, anything).
 * Later pages, refreshes and new tabs the same day are not counted again.
 * Skips /admin routes.
 */
export function VisitorTracker() {
  const location = useLocation();

  useEffect(() => {
    if (isAdminRoute()) return;

    const today = dhakaToday();
    try {
      if (localStorage.getItem(VISIT_DAY_KEY) === today) return;
      localStorage.setItem(VISIT_DAY_KEY, today);
    } catch {
      // Storage blocked: fall back to "once per browser session" so we never count every page.
      try {
        if (sessionStorage.getItem(VISIT_DAY_KEY) === today) return;
        sessionStorage.setItem(VISIT_DAY_KEY, today);
      } catch {
        return;
      }
    }

    const forget = () => {
      try { localStorage.removeItem(VISIT_DAY_KEY); } catch { /* ignore */ }
      try { sessionStorage.removeItem(VISIT_DAY_KEY); } catch { /* ignore */ }
    };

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
      .then((res) => {
        if (!res.ok) forget(); // not saved: try again on the next page
      })
      .catch(() => {
        forget(); // tracking must never break the storefront
      });
  }, [location.pathname, location.search]);

  return null;
}
