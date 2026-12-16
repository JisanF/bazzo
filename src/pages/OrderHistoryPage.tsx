import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { supabase } from '../lib/supabase';
import { formatTaka } from '../lib/constants';
import type { OrderStatus } from '../lib/types';
import { Package, Loader2, MapPin, CreditCard } from 'lucide-react';
import { GlowButton, GLOW } from '../components/GlowButton';
import { EmptyState } from '../components/EmptyState';

const STATUS_STYLE: Record<OrderStatus, string> = {
  pending: 'bg-amber-50 text-amber-600',
  confirmed: 'bg-blue-50 text-blue-600',
  shipped: 'bg-orange-50 text-orange-700',
  delivered: 'bg-mint-500/10 text-mint-600',
  cancelled: 'bg-red-50 text-red-600',
};

interface HistoryOrder {
  order_code: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  total: number;
  payment_method: string;
  status: OrderStatus;
  created_at: string;
}

const PAY_LABEL: Record<string, string> = { cod: 'Cash on Delivery', bkash: 'bKash', nagad: 'Nagad' };

export function OrderHistoryPage() {
  const { account } = useStore();
  const [orders, setOrders] = useState<HistoryOrder[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!account) {
      setOrders(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    supabase
      .from('orders')
      .select('order_code,items,total,payment_method,status,created_at')
      .order('created_at', { ascending: false })
      .limit(50)
      .then(({ data }) => {
        setOrders((data ?? []) as HistoryOrder[]);
        setLoading(false);
      });
  }, [account]);

  if (!account) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <Package size={56} className="mx-auto text-neutral-300" />
        <h1 className="mt-4 text-2xl font-black text-ink">Sign in to see your orders</h1>
        <p className="mt-2 text-sm text-neutral-500">
          Your order history appears here after you sign in and place an order while signed in.
        </p>
        <GlowButton onClick={() => navigateHome()} trigger="hover" colors={GLOW.orange} className="mt-6">
          Continue Shopping
        </GlowButton>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 size={30} className="animate-spin text-flame-500" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-black text-ink">My Orders</h1>
      <p className="mt-2 text-sm text-neutral-500">Orders you placed while signed in.</p>

      <div className="mt-8 space-y-4">
        {orders && orders.length === 0 && (
          <EmptyState message="No orders yet. Your first order will appear here." />
        )}
        {orders?.map((o) => (
          <div key={o.order_code} className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-black text-ink">{o.order_code}</p>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_STYLE[o.status] ?? ''}`}>
                {o.status.charAt(0).toUpperCase() + o.status.slice(1)}
              </span>
            </div>
            <div className="mt-3 space-y-1.5 text-sm">
              {o.items.map((it, i) => (
                <div key={i} className="flex justify-between gap-3">
                  <span className="min-w-0 flex-1 truncate text-neutral-600">{it.name} × {it.quantity}</span>
                  <span className="shrink-0 font-semibold">{formatTaka(it.price * it.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-3 text-sm">
              <span className="flex items-center gap-1.5 text-neutral-500">
                <CreditCard size={14} /> {PAY_LABEL[o.payment_method] || o.payment_method}
              </span>
              <span className="font-black text-flame-600">{formatTaka(o.total)}</span>
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-neutral-400">
              <MapPin size={12} /> {new Date(o.created_at).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka' })}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-10 text-center text-sm text-neutral-500">
        Ordered as a guest? <Link to="/track" className="font-semibold text-flame-600 hover:underline">Track it by phone number</Link>
      </p>
    </div>
  );
}

function navigateHome() {
  window.location.href = '/';
}

export default OrderHistoryPage;
