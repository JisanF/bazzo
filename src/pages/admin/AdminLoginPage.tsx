import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FUNCTIONS_URL } from '../../lib/supabase';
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
      const res = await fetch(`${FUNCTIONS_URL}/admin-api?action=login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      localStorage.setItem(STORAGE_KEYS.adminToken, data.token);
      localStorage.setItem(STORAGE_KEYS.adminEmail, data.email);
      onLogin(data.token, data.email);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl bg-white p-10 shadow-2xl">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-40 items-center justify-center overflow-hidden rounded-2xl bg-white">
            <img src="/BAZZO.png" alt="Bazzo" className="h-16 w-40 object-cover object-center" />
          </div>
          <div className="mt-5 flex items-center justify-center gap-2 text-2xl font-black text-ink"><Lock size={20} className="text-flame-600" /> Bazzo Admin</div>
          <p className="mt-1 text-sm text-neutral-400">Sign in to manage your store</p>
        </div>

        {error && (
          <p className="mt-6 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
            <ShieldAlert size={16} /> {error}
          </p>
        )}

        <div className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-neutral-500">Email</label>
            <input
              type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@bazzo.com" dir="ltr"
              className="w-full rounded-xl border-2 border-neutral-200 px-4 py-3 text-sm outline-none focus:border-flame-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-neutral-500">Password</label>
            <input
              type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••" dir="ltr"
              className="w-full rounded-xl border-2 border-neutral-200 px-4 py-3 text-sm outline-none focus:border-flame-500"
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
          Default: admin@bazzo.com / admin123 — change it in Settings
        </p>
        <button type="button" onClick={() => navigate('/')} className="mt-3 block w-full text-center text-xs font-semibold text-neutral-400 hover:text-flame-600">
          ← Back to store
        </button>
      </form>
    </div>
  );
}
