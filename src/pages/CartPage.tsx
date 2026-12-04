import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { EmptyState } from '../components/EmptyState';
import { Countdown } from '../components/Countdown';
import { formatTaka } from '../lib/constants';
import { useMemo } from 'react';
import { Minus, Plus, Trash2, ArrowRight } from 'lucide-react';

export function CartPage() {
  const { tr, cart, updateQty, removeFromCart } = useStore();
  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  // Auto live offer: 5% off, resets automatically at month's end (Dhaka time)
  const offerDiscount = Math.round(subtotal * 0.05);
  const offerTotal = subtotal - offerDiscount;
  const offerDeadline = useMemo(() => {
    const dhaka = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Dhaka' }));
    dhaka.setMonth(dhaka.getMonth() + 1, 1);
    dhaka.setHours(0, 0, 0, 0);
    return dhaka.getTime();
  }, []);

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-8xl px-4 py-10">
        <h1 className="text-3xl font-black text-ink">{tr('cart')}</h1>
        <EmptyState message={tr('cartEmpty')} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-8xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-black text-ink">
        {tr('cart')} <span className="text-lg font-semibold text-neutral-400">({cart.length} items)</span>
      </h1>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {cart.map((item) => (
            <div key={item.id} className="flex items-center gap-4 rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm">
              <Link to={`/product/${item.slug}`} className="shrink-0">
                <img src={item.image} alt={item.name} className="h-24 w-24 rounded-xl object-cover" />
              </Link>
              <div className="min-w-0 flex-1">
                <Link to={`/product/${item.slug}`} className="clamp-2 text-sm font-bold text-ink hover:text-flame-600">
                  {item.name}
                </Link>
                <p className="mt-1 text-sm text-neutral-500">{formatTaka(item.price)} each</p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex items-center overflow-hidden rounded-full border border-neutral-200">
                    <button onClick={() => updateQty(item.id, item.quantity - 1)} className="p-2 hover:bg-neutral-100" aria-label="decrease">
                      <Minus size={14} />
                    </button>
                    <span className="w-9 text-center text-sm font-bold tabular-nums">{item.quantity}</span>
                    <button onClick={() => updateQty(item.id, item.quantity + 1)} className="p-2 hover:bg-neutral-100" aria-label="increase">
                      <Plus size={14} />
                    </button>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="rounded-full p-2 text-neutral-400 transition hover:bg-red-50 hover:text-red-500"
                    aria-label="remove"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <p className="shrink-0 text-lg font-extrabold text-ink">{formatTaka(item.price * item.quantity)}</p>
            </div>
          ))}
        </div>

        <div className="h-fit rounded-2xl border border-neutral-100 bg-white p-6 shadow-sm lg:sticky lg:top-40">
          <h2 className="text-lg font-black text-ink">Order Summary</h2>
          <div className="mt-4 space-y-3 border-b border-neutral-100 pb-4 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-500">{tr('subtotalLabel')}</span>
              <span className="font-bold">{formatTaka(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">{tr('delivery')}</span>
              <span className="flex items-center gap-2">
                <span className="text-xs text-neutral-400 line-through">{formatTaka(120)}</span>
                <span className="animate-text-glow text-sm font-black text-flame-600">FREE 🚚</span>
              </span>
            </div>
            {offerDiscount > 0 && (
              <div className="flex justify-between">
                <span className="text-neutral-500">🎁 {tr('offerTitle')}</span>
                <span className="font-black text-mint-600">-{formatTaka(offerDiscount)}</span>
              </div>
            )}
          </div>
          <div className="flex justify-between py-4 text-lg">
            <span className="font-bold">{tr('total')}</span>
            <span className="font-black text-flame-600">{formatTaka(offerTotal)}</span>
          </div>
          <div className="mb-4 flex items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-orange-50 to-red-50 px-3 py-2.5">
            <span className="min-w-0 text-xs font-bold text-flame-700">⏳ {tr('offerLose')}</span>
            <Countdown target={offerDeadline} boxClassName="!min-w-[34px] !py-0.5 !text-xs" />
          </div>
          <Link
            to="/checkout"
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-flame py-3.5 font-bold text-white transition hover:opacity-90"
          >
            {tr('proceedCheckout')} <ArrowRight size={18} />
          </Link>
          <Link to="/shop" className="mt-3 block text-center text-sm font-semibold text-neutral-500 hover:text-flame-600">
            {tr('continueShopping')}
          </Link>
        </div>
      </div>
    </div>
  );
}
