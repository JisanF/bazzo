import { useEffect, useState } from 'react';
import { useAdminApi, AdminLoading, AdminError, PageHeader } from './AdminLayout';
import { formatTaka } from '../../lib/constants';
import type { OrderStatus } from '../../lib/types';
import { Trash2, Loader2, Search, Phone, MapPin, StickyNote } from 'lucide-react';

const NEXT_STATUS: Record<string, OrderStatus> = {
  pending: 'confirmed', confirmed: 'shipped', shipped: 'delivered',
};

const STATUS_STYLE: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-600 border-amber-200',
  confirmed: 'bg-blue-50 text-blue-600 border-blue-200',
  shipped: 'bg-purple-50 text-purple-600 border-purple-200',
  delivered: 'bg-mint-500/10 text-mint-600 border-mint-500/30',
  cancelled: 'bg-red-50 text-red-600 border-red-200',
};

interface AdminOrder {
  id: string;
  order_code: string;
  customer_name: string;
  phone: string;
  address: string;
  district: string;
  note: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  subtotal: number;
  delivery_charge: number;
  total: number;
  payment_method: string;
  trx_id: string | null;
  screenshot_url: string | null;
  status: OrderStatus;
  created_at: string;
}

export function AdminOrdersPage() {
  const { api } = useAdminApi();
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [updatingId, setUpdatingId] = useState('');
  const [deletingId, setDeletingId] = useState('');

  const load = (q = '') => {
    setLoading(true);
    api('orders', {}, `&search=${encodeURIComponent(q)}`)
      .then((d) => setOrders(d.orders))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changeStatus = async (o: AdminOrder, status: OrderStatus) => {
    setUpdatingId(o.id);
    try {
      await api('orders', { method: 'PUT', body: JSON.stringify({ id: o.id, status }) });
      setOrders((prev) => prev.map((x) => (x.id === o.id ? { ...x, status } : x)));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Update failed');
    } finally {
      setUpdatingId('');
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm('Delete this order permanently? Use Cancel for fake orders instead.')) return;
    setDeletingId(id);
    try {
      await api('orders', { method: 'DELETE' }, `&id=${id}`);
      setOrders((prev) => prev.filter((o) => o.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed');
    } finally {
      setDeletingId('');
    }
  };

  return (
    <div>
      <PageHeader title="Orders" subtitle={`${orders.length} orders`} />

      {error && <AdminError message={error} />}

      <div className="mb-4 flex items-center gap-2 rounded-full border-2 border-neutral-200 bg-white px-4 py-2 max-w-md">
        <Search size={16} className="text-neutral-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && load(search)}
          placeholder="Search by phone, name or order ID..."
          className="flex-1 bg-transparent text-sm outline-none"
        />
        <button onClick={() => load(search)} className="rounded-full bg-gradient-flame px-4 py-1.5 text-xs font-bold text-white">
          Search
        </button>
      </div>

      {loading ? (
        <AdminLoading />
      ) : orders.length === 0 ? (
        <p className="rounded-2xl bg-white p-10 text-center text-neutral-400 shadow-sm">No orders found.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-3">
                    <span className="font-black text-ink">{o.order_code}</span>
                    <span className={`rounded-full border px-3 py-0.5 text-xs font-bold ${STATUS_STYLE[o.status]}`}>
                      {o.status}
                    </span>
                    <span className="rounded-full bg-neutral-100 px-3 py-0.5 text-xs font-bold uppercase text-neutral-500">
                      {o.payment_method === 'cod' ? 'COD' : o.payment_method}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-neutral-700">{o.customer_name}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-neutral-500" dir="ltr">
                    <Phone size={13} /> {o.phone}
                  </p>
                  <p className="mt-1 flex items-start gap-1.5 text-sm text-neutral-500">
                    <MapPin size={13} className="mt-0.5 shrink-0" /> {o.address}, {o.district}
                  </p>
                  {o.note && (
                    <p className="mt-1 flex items-start gap-1.5 text-sm italic text-neutral-400">
                      <StickyNote size={13} className="mt-0.5 shrink-0" /> {o.note}
                    </p>
                  )}
                  {o.trx_id && (
                    <p className="mt-1 text-sm text-neutral-500" dir="ltr">
                      TrxID: <span className="font-bold text-ink">{o.trx_id}</span>
                      {o.screenshot_url && (
                        <>
                          {' • '}
                          <a href={o.screenshot_url} target="_blank" rel="noreferrer" className="font-semibold text-flame-600 hover:underline">
                            View screenshot
                          </a>
                        </>
                      )}
                    </p>
                  )}
                  <div className="mt-3 space-y-0.5 text-sm text-neutral-600">
                    {o.items.map((it, i) => (
                      <p key={i}>{it.name} × {it.quantity} — {formatTaka(it.price * it.quantity)}</p>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-3">
                  <div className="text-right">
                    <p className="text-xs text-neutral-400">Total</p>
                    <p className="text-xl font-black text-flame-600">{formatTaka(o.total)}</p>
                    <p className="text-xs text-neutral-400">incl. {formatTaka(o.delivery_charge)} delivery</p>
                  </div>

                  <div className="flex flex-wrap justify-end gap-2">
                    {NEXT_STATUS[o.status] && (
                      <button
                        onClick={() => changeStatus(o, NEXT_STATUS[o.status])}
                        disabled={updatingId === o.id}
                        className="flex items-center gap-1.5 rounded-full bg-gradient-flame px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
                      >
                        {updatingId === o.id && <Loader2 size={12} className="animate-spin" />}
                        Mark {NEXT_STATUS[o.status]}
                      </button>
                    )}
                    {o.status !== 'cancelled' && o.status !== 'delivered' && (
                      <button
                        onClick={() => changeStatus(o, 'cancelled')}
                        className="rounded-full border border-red-200 px-4 py-2 text-xs font-bold text-red-500 transition hover:bg-red-50"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      onClick={() => remove(o.id)} disabled={deletingId === o.id}
                      className="rounded-full border border-neutral-200 p-2 text-neutral-400 transition hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
                      aria-label="delete order"
                    >
                      {deletingId === o.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                    </button>
                  </div>
                  <p className="text-xs text-neutral-400">
                    {new Date(o.created_at).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka' })}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
