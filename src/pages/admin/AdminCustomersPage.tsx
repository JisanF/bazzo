import { useEffect, useMemo, useState } from 'react';
import { useAdminApi, AdminLoading, AdminError, PageHeader } from './AdminLayout';
import { formatTaka } from '../../lib/constants';
import { CircleUserRound, Search, ShoppingBag, Users } from 'lucide-react';

interface Customer {
  id: string;
  email: string;
  name: string;
  avatar: string;
  provider: string;
  created_at: string;
  last_sign_in_at: string | null;
  orders: number;
  spent: number;
}

const dhaka = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }) : '-';

export function AdminCustomersPage() {
  const { api } = useAdminApi();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');

  useEffect(() => {
    api('customers')
      .then((d) => setCustomers(d.customers ?? []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [api]);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? customers.filter((c) => `${c.name} ${c.email}`.toLowerCase().includes(s)) : customers;
  }, [customers, q]);

  if (loading) return <AdminLoading />;
  if (error) return <AdminError message={error} />;

  const buyers = customers.filter((c) => c.orders > 0).length;

  return (
    <div>
      <PageHeader title="Customers" subtitle="People who signed in with Google" />

      <div className="mb-6 flex flex-wrap gap-4">
        <div className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-flame-50 text-flame-600"><Users size={20} /></span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-neutral-400">Signed-in users</p>
            <p className="text-xl font-black text-ink">{customers.length}</p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-mint-500/10 text-mint-600"><ShoppingBag size={20} /></span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-neutral-400">Placed an order</p>
            <p className="text-xl font-black text-ink">{buyers}</p>
          </div>
        </div>
      </div>

      <div className="mb-4 flex h-11 items-center overflow-hidden rounded-full border-2 border-neutral-200 bg-white focus-within:border-flame-500">
        <Search size={16} className="ml-4 shrink-0 text-neutral-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name or email"
          className="bare-field min-w-0 flex-1 border-0 bg-transparent px-3 text-sm outline-none"
        />
      </div>

      <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs uppercase tracking-wide text-neutral-400">
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Joined (Dhaka)</th>
                <th className="px-4 py-3">Last sign-in</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3">Spent</th>
              </tr>
            </thead>
            <tbody>
              {shown.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-neutral-400">No users yet.</td></tr>
              )}
              {shown.map((c) => (
                <tr key={c.id} className="border-b last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {c.avatar ? (
                        <img src={c.avatar} alt="" referrerPolicy="no-referrer" className="h-9 w-9 shrink-0 rounded-full object-cover" />
                      ) : (
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-flame-50 text-flame-600"><CircleUserRound size={20} /></span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-bold text-ink">{c.name || 'No name'}</p>
                        <p className="truncate text-xs text-neutral-500">{c.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-neutral-600">{dhaka(c.created_at)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-neutral-600">{dhaka(c.last_sign_in_at)}</td>
                  <td className="px-4 py-3 font-semibold">{c.orders}</td>
                  <td className="px-4 py-3 font-semibold text-flame-600">{c.spent ? formatTaka(c.spent) : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminCustomersPage;
