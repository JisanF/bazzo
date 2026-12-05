import { useState, useEffect } from 'react';
import { useAdminApi, AdminLoading, AdminError, PageHeader } from './AdminLayout';
import { supabase } from '../../lib/supabase';
import { Loader2, ShieldCheck, Wrench } from 'lucide-react';

export function AdminSettingsPage() {
  const { api } = useAdminApi();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // maintenance mode
  const [maintenance, setMaintenance] = useState(false);
  const [mSaving, setMSaving] = useState(false);

  // password change
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    api('settings')
      .then((d) => setMaintenance(!!d.settings?.maintenance_mode))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [api]);

  const toggleMaintenance = async (next: boolean) => {
    setMaintenance(next);
    setMSaving(true);
    setError('');
    try {
      await api('settings', { method: 'PUT', body: JSON.stringify({ maintenance_mode: next }) });
    } catch (e) {
      setMaintenance(!next);
      setError(e instanceof Error ? e.message : 'Failed to update maintenance mode');
    } finally {
      setMSaving(false);
    }
  };

  const changePassword = async () => {
    setPwMsg(''); setPwErr('');
    if (newPw.length < 6) return setPwErr('New password must be at least 6 characters');
    setPwSaving(true);
    try {
      const d = await api('change-password', {
        method: 'POST',
        body: JSON.stringify({ current_password: currentPw, new_password: newPw }),
      });
      localStorage.setItem('bazzo_admin_token', d.token);
      setCurrentPw(''); setNewPw('');
      setPwMsg('Password changed successfully.');
    } catch (e) {
      setPwErr(e instanceof Error ? e.message : 'Failed to change password');
    } finally {
      setPwSaving(false);
    }
  };

  if (loading) return <AdminLoading />;

  return (
    <div>
      <PageHeader title="Settings" subtitle="Password and site availability" />

      {error && <AdminError message={error} />}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-fit rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 font-black text-ink">
            <Wrench size={18} className="text-flame-600" /> Maintenance Mode
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-500">
            When turned on, visitors see a &ldquo;closed for maintenance&rdquo; screen instead of the
            store — nobody can browse or place orders. Your admin panel keeps working normally, so
            you can turn the store back on here at any time.
          </p>
          <button
            onClick={() => toggleMaintenance(!maintenance)}
            disabled={mSaving}
            aria-pressed={maintenance}
            className={`mt-5 flex w-full items-center justify-between rounded-2xl border-2 px-5 py-4 text-left transition ${
              maintenance ? 'border-red-200 bg-red-50' : 'border-neutral-200 bg-white hover:border-flame-300'
            }`}
          >
            <span>
              <span className={`block text-sm font-black ${maintenance ? 'text-red-600' : 'text-ink'}`}>
                {maintenance ? 'Store is CLOSED (maintenance on)' : 'Store is OPEN (live)'}
              </span>
              <span className="mt-0.5 block text-xs text-neutral-500">
                {maintenance ? 'Visitors see the maintenance screen' : 'Visitors can browse and order'}
              </span>
            </span>
            {mSaving ? (
              <Loader2 size={22} className="animate-spin text-flame-600" />
            ) : (
              <span
                className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                  maintenance ? 'bg-red-500' : 'bg-mint-500'
                }`}
              >
                <span
                  className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                    maintenance ? 'left-6' : 'left-1'
                  }`}
                />
              </span>
            )}
          </button>
        </div>

        <div className="h-fit rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 font-black text-ink">
            <ShieldCheck size={18} className="text-mint-500" /> Change Admin Password
          </h2>
          <div className="mt-5 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-neutral-500">Current Password</span>
              <input
                type="password" value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} dir="ltr"
                className="w-full rounded-xl border-2 border-neutral-200 px-4 py-2.5 text-sm outline-none focus:border-flame-500"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-neutral-500">New Password (min 6 chars)</span>
              <input
                type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} dir="ltr"
                className="w-full rounded-xl border-2 border-neutral-200 px-4 py-2.5 text-sm outline-none focus:border-flame-500"
              />
            </label>
            {pwErr && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{pwErr}</p>}
            {pwMsg && <p className="rounded-xl bg-mint-500/10 px-4 py-3 text-sm font-semibold text-mint-600">{pwMsg}</p>}
            <button
              onClick={changePassword} disabled={pwSaving}
              className="flex items-center gap-2 rounded-full bg-gradient-flame px-8 py-3 text-sm font-bold text-white shadow-md shadow-orange-200 disabled:opacity-60"
            >
              {pwSaving && <Loader2 size={16} className="animate-spin" />} Update Password
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
