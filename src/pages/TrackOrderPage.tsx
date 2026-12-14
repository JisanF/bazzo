import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { FUNCTIONS_URL, supabaseAnonKey } from '../lib/supabase';
import { formatTaka } from '../lib/constants';
import type { OrderStatus } from '../lib/types';
import { Search, Loader2, PackageSearch, MapPin, CreditCard } from 'lucide-react';
import { GlowButton, GLOW } from '../components/GlowButton';

const STEPS: Array<{ id: OrderStatus; en: string; bn: string }> = [
  { id: 'pending', en: 'Pending', bn: 'অপেক্ষমাণ' },
  { id: 'confirmed', en: 'Confirmed', bn: 'নিশ্চিত' },
  { id: 'shipped', en: 'Shipped', bn: 'পাঠানো হয়েছে' },
  { id: 'delivered', en: 'Delivered', bn: 'ডেলিভারি হয়েছে' },
];

const STATUS_STYLE: Record<OrderStatus, string> = {
  pending: 'bg-amber-50 text-amber-600',
  confirmed: 'bg-blue-50 text-blue-600',
  shipped: 'bg-orange-50 text-orange-700',
  delivered: 'bg-mint-500/10 text-mint-600',
  cancelled: 'bg-red-50 text-red-600',
};

interface TrackedOrder {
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

export function TrackOrderPage() {
  const { lang, tr } = useStore();
  const [phone, setPhone] = useState('');
  const [orders, setOrders] = useState<TrackedOrder[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const normalizedPhone = phone.replace(/[\s-]/g, '');
    if (!/^01[3-9]\d{8}$/.test(normalizedPhone)) {
      setError(lang === 'bn' ? 'সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন' : 'Please enter a valid 11-digit mobile number');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${FUNCTIONS_URL}/track-order?phone=${encodeURIComponent(normalizedPhone)}`, {
        headers: { apikey: supabaseAnonKey },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to find orders');
      setOrders(data.orders);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setOrders(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-flame-50">
          <PackageSearch size={36} className="text-flame-600" />
        </div>
        <h1 className="mt-6 text-3xl font-black text-ink md:text-4xl">{tr('trackTitle')}</h1>
        <p className="mt-2 text-neutral-500">{tr('trackSubtitle')}</p>
      </div>

      <form onSubmit={search} className="mx-auto mt-8 w-full max-w-lg">
        <div className="flex w-full items-center overflow-hidden rounded-full border-2 border-neutral-200 bg-white shadow-sm transition focus-within:border-flame-500 focus-within:shadow-lg focus-within:shadow-orange-100">
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="01712345678"
            inputMode="tel"
            dir="ltr"
            className="bare-field min-w-0 flex-1 bg-transparent px-4 py-3 text-base outline-none sm:px-5"
          />
          <span className="shrink-0 pr-4 text-neutral-400 sm:pr-5">
            <Search size={18} />
          </span>
        </div>
        <GlowButton type="submit" disabled={loading} colors={GLOW.white} className="mt-4 w-full">
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
          {lang === 'bn' ? 'খুঁজুন' : 'Find My Order'}
        </GlowButton>
      </form>

      {error && (
        <p className="mx-auto mt-4 w-fit rounded-full bg-red-50 px-5 py-2 text-sm font-semibold text-red-600">{error}</p>
      )}

      {orders && orders.length === 0 && (
        <p className="mt-12 text-center font-semibold text-neutral-400">{tr('noOrders')}</p>
      )}

      <div className="mt-10 space-y-6">
        {orders?.map((o) => <OrderCard key={o.order_code} order={o} lang={lang} />)}
      </div>
    </div>
  );
}

function OrderCard({ order, lang }: { order: TrackedOrder; lang: 'en' | 'bn' }) {
  const cancelled = order.status === 'cancelled';
  const currentIdx = STEPS.findIndex((s) => s.id === order.status);

  const payLabel: Record<string, string> = {
    cod: 'Cash on Delivery', bkash: 'bKash', nagad: 'Nagad',
  };

  return (
    <div className="rounded-2xl border border-neutral-100 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-neutral-400">Order</p>
          <p className="text-lg font-black text-ink">{order.order_code}</p>
        </div>
        <span className={`rounded-full px-4 py-1.5 text-sm font-bold ${STATUS_STYLE[order.status]}`}>
          {lang === 'bn'
            ? (STEPS.find((s) => s.id === order.status)?.bn ?? order.status)
            : order.status.charAt(0).toUpperCase() + order.status.slice(1)}
        </span>
      </div>

      {!cancelled && (
        <div className="mt-6 flex items-center">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex flex-1 items-center last:flex-none">
              <div className="flex flex-col items-center">
                <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                  i <= currentIdx ? 'bg-gradient-flame text-white' : 'bg-neutral-100 text-neutral-400'
                }`}>
                  {i + 1}
                </div>
                <span className={`mt-1.5 whitespace-nowrap text-[10px] font-semibold sm:text-xs ${i <= currentIdx ? 'text-flame-600' : 'text-neutral-400'}`}>
                  {lang === 'bn' ? s.bn : s.en}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`mx-1 mb-5 h-0.5 flex-1 rounded sm:mx-2 ${i < currentIdx ? 'bg-flame-500' : 'bg-neutral-100'}`} />
              )}
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 space-y-2 border-t border-neutral-100 pt-4 text-sm">
        {order.items.map((it, i) => (
          <div key={i} className="flex justify-between">
            <span className="text-neutral-600">{it.name} × {it.quantity}</span>
            <span className="font-semibold">{formatTaka(it.price * it.quantity)}</span>
          </div>
        ))}
        <div className="flex justify-between border-t border-neutral-100 pt-2">
          <span className="flex items-center gap-1.5 text-neutral-500"><MapPin size={14} /> Delivery</span>
          <span className="animate-text-glow font-black text-flame-600">TRA 🚚</span>
        </div>
        <div className="flex justify-between pt-1">
          <span className="flex items-center gap-1.5 font-bold text-ink"><CreditCard size={14} /> {payLabel[order.payment_method] || order.payment_method}</span>
          <span className="font-black text-flame-600">{formatTaka(order.total)}</span>
        </div>
      </div>

      <p className="mt-3 text-xs text-neutral-400">
        {new Date(order.created_at).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-GB', { timeZone: 'Asia/Dhaka' })}
      </p>
    </div>
  );
}
