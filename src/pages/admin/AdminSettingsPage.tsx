import { useEffect, useState } from 'react';
import { useAdminApi, AdminLoading, AdminError, PageHeader } from './AdminLayout';
import type { StoreSettings } from '../../lib/types';
import { Loader2, ShieldCheck, Send } from 'lucide-react';

export function AdminSettingsPage() {
  const { api } = useAdminApi();
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  // password change
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    api('settings')
      .then((d) => setSettings(d.settings))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [api]);

  const save = async () => {
    if (!settings) return;
    setSaving(true);
    setError('');
    try {
      const { id, created_at, ...fields } = settings as StoreSettings & { id?: number; created_at?: string };
      await api('settings', { method: 'PUT', body: JSON.stringify(fields) });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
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

  if (loading || !settings) return <AdminLoading />;

  const fields: Array<{ key: keyof StoreSettings; label: string }> = [
    { key: 'store_name', label: 'Store Name' },
    { key: 'tagline_en', label: 'Tagline (English)' },
    { key: 'tagline_bn', label: 'Tagline (Bangla)' },
    { key: 'bkash_number', label: 'bKash Number' },
    { key: 'nagad_number', label: 'Nagad Number' },
    { key: 'rocket_number', label: 'Rocket Number' },
    { key: 'delivery_inside_khulna', label: 'Delivery Charge — Inside Khulna (৳)' },
    { key: 'delivery_outside_khulna', label: 'Delivery Charge — Outside Khulna (৳)' },
    { key: 'whatsapp_number', label: 'WhatsApp Number (8801...)' },
    { key: 'facebook_link', label: 'Facebook Page Link' },
  ];

  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle="Store configuration shown across the site"
        action={
          <button
            onClick={save} disabled={saving}
            className="flex items-center gap-2 rounded-full bg-gradient-flame px-6 py-2.5 text-sm font-bold text-white disabled:opacity-60"
          >
            {saving && <Loader2 size={16} className="animate-spin" />}
            {saved ? 'Saved!' : 'Save Changes'}
          </button>
        }
      />

      {error && <AdminError message={error} />}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 font-black text-ink">Store & Payments</h2>
          <div className="space-y-4">
            {fields.map((f) => (
              <label key={f.key} className="block">
                <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-neutral-500">{f.label}</span>
                <input
                  value={String(settings[f.key] ?? '')}
                  onChange={(e) => setSettings({ ...settings, [f.key]: e.target.value })}
                  dir={['store_name', 'tagline_en', 'tagline_bn'].includes(f.key) ? undefined : 'ltr'}
                  className="w-full rounded-xl border-2 border-neutral-200 px-4 py-2.5 text-sm outline-none focus:border-flame-500"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="h-fit rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 font-black text-ink">
            <Send size={18} className="text-flame-600" /> Telegram Notifications
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-500">
            Telegram sends you a message for every new order, customer support messages, and a
            one-time alert for each new visitor type (country + source + device). Create a bot with{' '}
            <span className="font-bold text-ink">@BotFather</span> in Telegram (send it
            <span className="font-bold text-ink"> /newbot</span>), copy the token it gives you, and
            your user ID is what <span className="font-bold text-ink">@userinfobot</span> shows.
          </p>
          <div className="mt-5 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-neutral-500">
                Telegram User ID / Chat ID
              </span>
              <input
                value={settings.telegram_chat_id ?? ''}
                onChange={(e) => setSettings({ ...settings, telegram_chat_id: e.target.value })}
                dir="ltr" placeholder="2144107007" inputMode="numeric"
                className="w-full rounded-xl border-2 border-neutral-200 px-4 py-2.5 text-sm outline-none focus:border-flame-500"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-neutral-500">
                Bot Token (from @BotFather)
              </span>
              <input
                value={settings.telegram_bot_token ?? ''}
                onChange={(e) => setSettings({ ...settings, telegram_bot_token: e.target.value })}
                dir="ltr" placeholder="7123456789:AAH..." type="password" autoComplete="off"
                className="w-full rounded-xl border-2 border-neutral-200 px-4 py-2.5 text-sm outline-none focus:border-flame-500"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-neutral-500">
                Additional Telegram Accounts (optional)
              </span>
              <input
                value={settings.telegram_chat_ids ?? ''}
                onChange={(e) => setSettings({ ...settings, telegram_chat_ids: e.target.value })}
                dir="ltr" placeholder="987654321, 123456789" autoComplete="off"
                className="w-full rounded-xl border-2 border-neutral-200 px-4 py-2.5 text-sm outline-none focus:border-flame-500"
              />
              <span className="mt-1 block text-[11px] text-neutral-400">
                Add more chat IDs separated by commas. Every order, support message, and first-time visitor alert goes to all of them.
              </span>
            </label>
            <p className="rounded-xl bg-flame-50 px-4 py-3 text-xs font-medium leading-relaxed text-neutral-600">
              Saved securely on the server. Visitors and customers can never see your token — only
              this admin panel and the notification service can read it.
            </p>
            <p className="text-xs text-neutral-400">
              Tip: after entering your details, send any message to your new bot once in Telegram
              (press START) so it is allowed to message you.
            </p>
          </div>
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
