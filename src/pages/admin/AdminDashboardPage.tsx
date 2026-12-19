import { useAdminApi, AdminLoading, AdminError, useAdminData } from './AdminLayout';
import { formatTaka } from '../../lib/constants';
import { statusLabel } from '../../lib/types';
import {
  TrendingUp, ShoppingCart, Package, Eye, AlertTriangle,
} from 'lucide-react';

interface Stats {
  total_sales: number;
  total_orders: number;
  pending_orders: number;
  total_products: number;
  visitors_today: number;
  chart: Array<{ day: string; sales: number }>;
  recent_orders: Array<{
    order_code: string; customer_name: string; total: number; status: string; created_at: string;
  }>;
  low_stock: Array<{ id: string; name: string; stock: number }>;
  top_cities: Array<{ city: string; count: number }>;
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-600',
  confirmed: 'bg-blue-50 text-blue-600',
  shipped: 'bg-purple-50 text-purple-600',
  delivered: 'bg-mint-500/10 text-mint-600',
  cancelled: 'bg-red-50 text-red-600',
};

export function AdminDashboardPage() {
  const { api } = useAdminApi();
  const { data, loading, error } = useAdminData<Stats>(
    () => api('stats') as Promise<Stats>,
    [api]
  );

  if (loading) return <AdminLoading />;
  if (error) return <AdminError message={error} />;
  if (!data) return null;

  const cards = [
    { label: 'Total Sales', value: formatTaka(data.total_sales), icon: TrendingUp, color: 'bg-flame-50 text-flame-600' },
    { label: 'Total Orders', value: String(data.total_orders), sub: `${data.pending_orders} pending`, icon: ShoppingCart, color: 'bg-blue-50 text-blue-600' },
    { label: 'Total Products', value: String(data.total_products), icon: Package, color: 'bg-purple-50 text-purple-600' },
    { label: 'Visitors Today', value: String(data.visitors_today), icon: Eye, color: 'bg-mint-500/10 text-mint-600' },
  ];

  const maxSales = Math.max(...data.chart.map((c) => c.sales), 1);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-black text-ink">Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm">
            <span className={`flex h-12 w-12 items-center justify-center rounded-xl [&_svg]:h-5 [&_svg]:w-5 ${c.color}`}>
              <c.icon />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-neutral-400">{c.label}</p>
              <p className="text-xl font-black text-ink">{c.value}</p>
              {c.sub && <p className="text-xs text-neutral-400">{c.sub}</p>}
            </div>
          </div>
        ))}
      </div>

      {data.low_stock.length > 0 && (
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <p className="flex items-center gap-2 font-bold text-amber-700">
            <AlertTriangle size={18} /> Low Stock Alert ({data.low_stock.length})
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {data.low_stock.map((p) => (
              <span key={p.id} className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-amber-700 shadow-sm">
                {p.name} — {p.stock} left
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="font-black text-ink">Sales — Last 7 Days</h2>
          <div className="mt-6 flex h-52 items-end gap-3">
            {data.chart.map((c) => (
              <div key={c.day} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-[10px] font-bold text-neutral-400">
                  {c.sales > 0 ? formatTaka(c.sales) : ''}
                </span>
                <div
                  className="w-full rounded-t-lg bg-gradient-to-t from-orange-600 to-orange-400 transition-all"
                  style={{ height: `${Math.max(4, (c.sales / maxSales) * 100)}%`, minHeight: 4 }}
                />
                <span className="text-[10px] text-neutral-400">
                  {new Date(c.day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="font-black text-ink">Top Visitor Cities</h2>
          <div className="mt-4 space-y-3">
            {data.top_cities.length === 0 && <p className="text-sm text-neutral-400">No visitor data yet.</p>}
            {data.top_cities.map((c) => (
              <div key={c.city} className="flex items-center justify-between text-sm">
                <span className="truncate font-semibold text-neutral-600">{c.city}</span>
                <span className="ml-2 shrink-0 rounded-full bg-flame-50 px-2.5 py-0.5 text-xs font-bold text-flame-600">
                  {c.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl bg-white shadow-sm">
        <h2 className="p-6 pb-2 font-black text-ink">Recent Orders</h2>
        {data.recent_orders.length === 0 ? (
          <p className="p-6 pt-2 text-sm text-neutral-400">No orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase tracking-wide text-neutral-400">
                  <th className="px-6 py-3">Order</th>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Total</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.recent_orders.map((o) => (
                  <tr key={o.order_code} className="border-b last:border-0">
                    <td className="px-6 py-3 font-bold text-ink">{o.order_code}</td>
                    <td className="px-6 py-3">{o.customer_name}</td>
                    <td className="px-6 py-3 font-semibold">{formatTaka(o.total)}</td>
                    <td className="px-6 py-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_COLORS[o.status]}`}>
                        {statusLabel(o.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

