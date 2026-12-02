import { useEffect, useState } from 'react';
import { useAdminApi, AdminLoading, AdminError, PageHeader } from './AdminLayout';
import type { Banner } from '../../lib/types';
import { Plus, Pencil, Trash2, X, Loader2 } from 'lucide-react';

const EMPTY: Partial<Banner> = {
  image_url: '', title_en: '', title_bn: '', subtitle_en: '', subtitle_bn: '',
  badge: '', cta_link: '/shop', sort_order: 0, active: true,
};

export function AdminBannersPage() {
  const { api } = useAdminApi();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<null | Partial<Banner>>(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    api('banners')
      .then((d) => setBanners(d.banners))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    setError('');
    try {
      if (editing.id) {
        await api('banners', { method: 'PUT', body: JSON.stringify(editing) });
      } else {
        await api('banners', { method: 'POST', body: JSON.stringify(editing) });
      }
      setEditing(null);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm('Delete this banner?')) return;
    try {
      await api('banners', { method: 'DELETE' }, `&id=${id}`);
      setBanners((prev) => prev.filter((b) => b.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed');
    }
  };

  if (loading && banners.length === 0) return <AdminLoading />;

  return (
    <div>
      <PageHeader
        title="Banners"
        subtitle="Hero slider slides shown on the home page"
        action={
          <button
            onClick={() => setEditing({ ...EMPTY, sort_order: banners.length + 1 })}
            className="flex items-center gap-2 rounded-full bg-gradient-flame px-6 py-2.5 text-sm font-bold text-white"
          >
            <Plus size={16} /> Add Banner
          </button>
        }
      />

      {error && <AdminError message={error} />}

      <div className="grid gap-5 md:grid-cols-2">
        {banners.map((b) => (
          <div key={b.id} className="overflow-hidden rounded-2xl bg-white shadow-sm">
            <img src={b.image_url} alt={b.title_en} className="h-44 w-full object-cover" />
            <div className="p-5">
              <div className="flex items-center justify-between">
                {b.badge && (
                  <span className="rounded-full bg-gradient-flame px-3 py-0.5 text-[10px] font-bold tracking-widest text-white">
                    {b.badge}
                  </span>
                )}
                {!b.active && (
                  <span className="rounded-full bg-neutral-100 px-3 py-0.5 text-[10px] font-bold text-neutral-500">INACTIVE</span>
                )}
              </div>
              <p className="mt-2 font-black text-ink">{b.title_en}</p>
              <p className="text-sm text-neutral-500">{b.title_bn}</p>
              <p className="mt-1 text-xs text-neutral-400">{b.subtitle_en}</p>
              <div className="mt-4 flex gap-2">
                <button onClick={() => setEditing(b)} className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-flame py-2 text-xs font-bold text-white">
                  <Pencil size={13} /> Edit
                </button>
                <button onClick={() => remove(b.id)} className="rounded-full border border-red-200 px-4 py-2 text-xs font-bold text-red-500 hover:bg-red-50">
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setEditing(null)}>
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-8" onClick={(e) => e.stopPropagation()}>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-black text-ink">{editing.id ? 'Edit Banner' : 'Add Banner'}</h2>
              <button onClick={() => setEditing(null)} aria-label="close"><X size={22} /></button>
            </div>
            <div className="space-y-4">
              {([
                ['image_url', 'Image URL'], ['title_en', 'Title (English)'], ['title_bn', 'Title (Bangla)'],
                ['subtitle_en', 'Subtitle (English)'], ['subtitle_bn', 'Subtitle (Bangla)'],
                ['badge', 'Badge text'], ['cta_link', 'Button link (e.g. /shop)'],
              ] as const).map(([key, label]) => (
                <label key={key} className="block">
                  <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-neutral-500">{label}</span>
                  <input
                    value={editing[key] || ''}
                    onChange={(e) => setEditing({ ...editing, [key]: e.target.value })}
                    dir={key.startsWith('image') || key === 'cta_link' ? 'ltr' : undefined}
                    className="w-full rounded-xl border-2 border-neutral-200 px-4 py-2.5 text-sm outline-none focus:border-flame-500"
                  />
                </label>
              ))}
              <div className="grid grid-cols-2 gap-4">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-neutral-500">Sort order</span>
                  <input
                    type="number" value={editing.sort_order ?? 0}
                    onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })}
                    className="w-full rounded-xl border-2 border-neutral-200 px-4 py-2.5 text-sm outline-none focus:border-flame-500"
                  />
                </label>
                <label className="flex items-end gap-2 pb-2 text-sm font-semibold text-neutral-700">
                  <input
                    type="checkbox" checked={editing.active ?? true}
                    onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                    className="h-4 w-4 accent-orange-600"
                  />
                  Active
                </label>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setEditing(null)} className="rounded-full bg-neutral-100 px-8 py-3 font-bold text-neutral-600">Cancel</button>
              <button onClick={save} disabled={saving} className="flex items-center gap-2 rounded-full bg-gradient-flame px-8 py-3 font-bold text-white disabled:opacity-60">
                {saving && <Loader2 size={16} className="animate-spin" />} Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
