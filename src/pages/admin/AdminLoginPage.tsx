import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FUNCTIONS_URL, supabaseAnonKey } from '../../lib/supabase';
import { STORAGE_KEYS } from '../../lib/constants';
import { Lock, Loader2, LogIn, ShieldAlert } from 'lucide-react';

export function AdminLoginPage({ onLogin }: { onLogin: (token: string, email: string) => void }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (!FUNCTIONS_URL) {
        throw new Error('The Supabase connection is unavailable.');
      }

      let res: Response;
      try {
        res = await fetch(`${FUNCTIONS_URL}/admin-api?action=login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: supabaseAnonKey },
          body: JSON.stringify({ email, password }),
        });
      } catch {
        throw new Error('The Supabase admin service is unavailable right now. The site is deployed, but the login service is not responding.');
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Admin service error (${res.status})`);
      localStorage.setItem(STORAGE_KEYS.adminToken, data.token);
      localStorage.setItem(STORAGE_KEYS.adminEmail, data.email);
      onLogin(data.token, data.email);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to connect to the admin service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-orange-50 px-4 py-8">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-orange-200/60 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-orange-300/50 blur-3xl" />
      <form onSubmit={submit} className="relative w-full max-w-md rounded-3xl border border-orange-100 bg-white p-7 shadow-2xl shadow-orange-200/50 sm:p-10">
        <div className="text-center">
          <div className="mx-auto flex h-20 w-48 items-center justify-center rounded-2xl bg-white">
            <img src="/BAZZO.png" alt="Bazzo" className="h-20 w-48 object-contain object-center" />
          </div>
          <div className="mt-5 flex items-center justify-center gap-2 text-2xl font-black text-ink"><Lock size={20} className="text-flame-600" /> Bazzo Administrator</div>
          <p className="mt-1 text-sm text-neutral-400">SHOP MANAGEMENT PANEL</p>
        </div>

        {error && (
          <p className="mt-6 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
            <ShieldAlert size={16} /> {error}
          </p>
        )}

        <div className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-neutral-500">secret code 🤠</label>
            <input
              type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@bazzo.com" dir="ltr"
              className="w-full rounded-xl border-2 border-neutral-200 px-4 py-3 text-sm outline-none transition focus:border-flame-500 focus:ring-4 focus:ring-orange-100"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-neutral-500">Password 🔑</label>
            <input
              type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••" dir="ltr"
              className="w-full rounded-xl border-2 border-neutral-200 px-4 py-3 text-sm outline-none transition focus:border-flame-500 focus:ring-4 focus:ring-orange-100"
            />
          </div>
        </div>

        <button
          type="submit" disabled={loading}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-flame py-3.5 font-bold text-white transition hover:opacity-90 disabled:opacity-60"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : <LogIn size={18} />} Sign In
        </button>

        <p className="mt-5 text-center text-xs text-neutral-400">
          ⚠️ NotForYou: bazzo administrator only / user or hacker — not allowed ❌
        </p>
        <button type="button" onClick={() => navigate('/')} className="mt-3 block w-full text-center text-xs font-semibold text-neutral-400 hover:text-flame-600">
          ← Back to store
        </button>
      </form>
    </div>
  );
}
