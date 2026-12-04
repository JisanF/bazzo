import { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { FUNCTIONS_URL, supabaseAnonKey } from '../lib/supabase';

interface Activity {
  district: string;
  item: string;
  minutesAgo: number;
}

/* "X just ordered" social-proof toast, built from REAL anonymized orders
   (district + product name only — no names, no phones). Shows at most one
   toast per visit, ~8s after load, never on admin or checkout. */
export function RecentActivityToast() {
  const { lang } = useStore();
  const [activity, setActivity] = useState<Activity | null>(null);

  useEffect(() => {
    if (!FUNCTIONS_URL) return;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`${FUNCTIONS_URL}/recent-activity`, {
          headers: { apikey: supabaseAnonKey },
        });
        if (!res.ok) return;
        const data: { activity?: Activity[] } = await res.json();
        const list = data.activity ?? [];
        if (list.length > 0) {
          setActivity(list[Math.floor(Math.random() * list.length)]);
        }
      } catch {
        // Social proof is decorative — failures are silent.
      }
    }, 8000);
    return () => clearTimeout(timer);
  }, []);

  if (!activity) return null;

  const time = activity.minutesAgo >= 60
    ? lang === 'bn' ? `${Math.floor(activity.minutesAgo / 60)} ঘণ্টা আগে` : `${Math.floor(activity.minutesAgo / 60)} hr ago`
    : lang === 'bn' ? `${activity.minutesAgo} মিনিট আগে` : `${activity.minutesAgo} min ago`;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-40 max-w-[calc(100vw-2rem)] animate-[fadeInUp_.5s_ease] rounded-2xl border border-neutral-100 bg-white p-3.5 pr-5 shadow-xl shadow-orange-100/80 sm:bottom-6 sm:left-6"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint-500/10 text-lg" aria-hidden="true">✅</span>
        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-ink sm:text-sm">
            {lang === 'bn' ? `${activity.district} থেকে কেউ অর্ডার করেছে` : `Someone from ${activity.district} just ordered`}
          </p>
          <p className="truncate text-xs text-neutral-500">
            {activity.item} · {time}
          </p>
        </div>
      </div>
    </div>
  );
}
