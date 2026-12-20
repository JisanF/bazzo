import { useEffect, useState } from 'react';
import { useAdminApi, AdminLoading, AdminError, PageHeader } from './AdminLayout';
import { Globe, Smartphone, Monitor, Eye, Compass } from 'lucide-react';

function getCountryFlag(countryCode?: string): string | null {
  const code = countryCode?.trim().toUpperCase();
  if (!code || !/^[A-Z]{2}$/.test(code)) return null;
  return String.fromCodePoint(
    0x1f1e6 + code.charCodeAt(0) - 65,
    0x1f1e6 + code.charCodeAt(1) - 65
  );
}

interface Visitor {
  id: string;
  country: string;
  country_code: string;
  city?: string | null;
  user_agent?: string | null;
  device: string;
  source: string;
  created_at: string;
}

export function AdminVisitorsPage() {
  const { api } = useAdminApi();
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [todayCount, setTodayCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api('visitors')
      .then((d) => {
        setVisitors(d.visitors ?? []);
        setTodayCount(d.today_count ?? 0);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [api]);

  if (loading) return <AdminLoading />;
  if (error) return <AdminError message={error} />;

  return (
    <div>
      <PageHeader title="Visitors" subtitle="Live visitor analytics (latest 300 visits)" />

      <div className="mb-6 flex flex-wrap gap-4">
        <div className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-mint-500/10 text-mint-600">
            <Eye size={20} />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-neutral-400">Visitors Today</p>
            <p className="text-xl font-black text-ink">{todayCount}</p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-flame-50 text-flame-600">
            <Globe size={20} />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-neutral-400">Total Tracked</p>
            <p className="text-xl font-black text-ink">{visitors.length}</p>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs uppercase tracking-wide text-neutral-400">
                <th className="px-4 py-3">Time (Dhaka)</th>
                <th className="px-4 py-3">Country</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Device</th>
              </tr>
            </thead>
            <tbody>
              {visitors.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-neutral-400">
                    No visitors tracked yet.
                  </td>
                </tr>
              )}
              {visitors.map((v) => {
                const flag = getCountryFlag(v.country_code);
                return (
                  <tr key={v.id} className="border-b last:border-0 hover:bg-neutral-50">
                    <td className="whitespace-nowrap px-4 py-3 text-neutral-600">
                      {new Date(v.created_at).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka' })}
                    </td>
                    <td className="px-4 py-3">
                      {flag ? (
                        <span className="mr-1.5">{flag}</span>
                      ) : (
                        <Globe size={15} className="mr-1 inline text-neutral-400" />
                      )}
                      {v.country || v.country_code || 'Unknown'}
                      {v.city && <span className="block text-xs text-neutral-400">📍 {v.city}</span>}
                    </td>
                    <td className="px-4 py-3 text-neutral-600">
                      <span className="inline-flex items-center gap-1.5" dir="ltr">
                        <Compass size={14} className="text-flame-600" />
                        {v.source || 'Direct'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 capitalize">
                        {v.device === 'mobile' ? (
                          <Smartphone size={15} className="text-flame-600" />
                        ) : (
                          <Monitor size={15} className="text-neutral-500" />
                        )}
                        {v.device || 'Unknown'}
                      </span>
                      {v.user_agent && <span className="block text-xs text-neutral-400">{v.user_agent}</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
