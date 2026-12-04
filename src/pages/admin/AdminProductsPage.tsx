import { useEffect, useState } from 'react';
import { useAdminApi, AdminLoading, AdminError, PageHeader } from './AdminLayout';
import { CATEGORIES } from '../../lib/types';
import type { Product } from '../../lib/types';
import { Plus, Pencil, Trash2, X, Loader2, Search, Zap, Link2 } from 'lucide-react';
import { Countdown } from '../../components/Countdown';
import { isHttpUrl, parseMediaList, type MediaKind } from '../../lib/media';

const EMPTY: Partial<Product> & { images_text: string; media_text: string } = {
  name: '', slug: '', description: '', category: 'Fashion', price: 0, old_price: null,
  discount_percent: 0, stock: 0, images_text: '', media_text: '', featured: false,
  bestseller: false, new_arrival: true, flash_deal: false,
};

export function AdminProductsPage() {
  const { api } = useAdminApi();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<null | (typeof EMPTY)>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [search, setSearch] = useState('');
  const [deletingId, setDeletingId] = useState('');

  const load = () => {
    setLoading(true);
    api('products')
      .then((d) => setProducts(d.products))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openEdit = (p?: Product) => {
    setFormError('');
    if (p) {
      setEditing({
        ...p,
        images_text: (p.images || []).join('\n'),
        media_text: (p.media_urls || []).join('\n'),
        old_price: p.old_price,
      });
    } else {
      setEditing({ ...EMPTY });
    }
  };

  const save = async () => {
    if (!editing) return;
    setFormError('');
    if (!editing.name?.trim()) return setFormError('Product name is required');
    const images = editing.images_text.split('\n').map((s) => s.trim()).filter(Boolean);
    if (images.length === 0) return setFormError('At least one image URL is required');
    const media = parseMediaList(editing.media_text || '');
    if (media === null) return setFormError('Media links must be valid http(s) image, video, YouTube, or Vimeo links');
    const slug = editing.slug?.trim() || editing.name!.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        slug,
        category: editing.category,
        price: Number(editing.price),
        old_price: editing.old_price ? Number(editing.old_price) : null,
        discount_percent: Number(editing.discount_percent) || 0,
        stock: Number(editing.stock) || 0,
        images,
        featured: !!editing.featured,
        bestseller: !!editing.bestseller,
        new_arrival: !!editing.new_arrival,
        flash_deal: !!editing.flash_deal,
        media_urls: media,
      };
      if (!editing.id) {
        payload.name = editing.name;
        payload.description = editing.description || '';
      }
      const request = {
        id: editing.id,
        ...payload,
      };
      if (editing.id) {
        await api('products', { method: 'PUT', body: JSON.stringify(request) });
      } else {
        await api('products', { method: 'POST', body: JSON.stringify(payload) });
      }
      setEditing(null);
      load();
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm('Delete this product permanently?')) return;
    setDeletingId(id);
    try {
      await api('products', { method: 'DELETE' }, `&id=${id}`);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed');
    } finally {
      setDeletingId('');
    }
  };

  const filtered = products.filter(
    (p) => !search.trim() || p.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading && products.length === 0) return <AdminLoading />;
  if (error) return <AdminError message={error} />;

  return (
    <div>
      <PageHeader
        title="Products"
        subtitle={`${products.length} products in catalog`}
        action={
          <button onClick={() => openEdit()} className="flex items-center gap-2 rounded-full bg-gradient-flame px-6 py-2.5 text-sm font-bold text-white transition hover:opacity-90">
            <Plus size={16} /> Add Product
          </button>
        }
      />

      <div className="mb-4 flex items-center gap-2 rounded-full border-2 border-neutral-200 bg-white px-4 py-2 max-w-md">
        <Search size={16} className="text-neutral-400" />
        <input
          value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products..."
          className="bare-field flex-1 bg-transparent text-sm outline-none"
        />
      </div>

      <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs uppercase tracking-wide text-neutral-400">
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Flags</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-b last:border-0 hover:bg-neutral-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={p.images[0]} alt="" className="h-11 w-11 rounded-lg object-cover" />
                      <span className="clamp-2 max-w-60 font-semibold text-ink">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-neutral-500">{p.category}</td>
                  <td className="px-4 py-3 font-semibold">৳{p.price.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className={p.stock <= 5 ? 'font-bold text-red-500' : 'text-neutral-600'}>{p.stock}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {p.featured && <FlagChip label="F" />}
                      {p.bestseller && <FlagChip label="B" />}
                      {p.new_arrival && <FlagChip label="N" />}
                      {p.flash_deal && <FlagChip label="⚡" />}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => openEdit(p)} className="rounded-lg p-2 text-neutral-500 transition hover:bg-flame-50 hover:text-flame-600" aria-label="edit">
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => remove(p.id)} disabled={deletingId === p.id}
                        className="rounded-lg p-2 text-neutral-500 transition hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
                        aria-label="delete"
                      >
                        {deletingId === p.id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* editor modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setEditing(null)}>
          <div className="max-h-[calc(100dvh-1rem)] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-4 sm:p-8" onClick={(e) => e.stopPropagation()}>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-black text-ink">{editing.id ? 'Edit Product' : 'Add Product'}</h2>
              <button onClick={() => setEditing(null)} aria-label="close"><X size={22} /></button>
            </div>

            {formError && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{formError}</p>}

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                {editing.id ? (
                  <div className="rounded-xl bg-neutral-50 px-4 py-3">
                    <span className="block text-xs font-bold uppercase tracking-wide text-neutral-400">Product</span>
                    <p className="mt-1 font-bold text-ink">{editing.name}</p>
                  </div>
                ) : (
                  <AdminInput label="Product Name" value={editing.name || ''} onChange={(v) => setEditing({ ...editing, name: v })} />
                )}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <AdminInput label="Price (৳)" type="number" value={String(editing.price ?? '')} onChange={(v) => setEditing({ ...editing, price: Number(v) })} />
                  <AdminInput label="Old Price (৳)" type="number" value={editing.old_price == null ? '' : String(editing.old_price)} onChange={(v) => setEditing({ ...editing, old_price: v ? Number(v) : null })} />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <AdminInput label="Stock" type="number" value={String(editing.stock ?? '')} onChange={(v) => setEditing({ ...editing, stock: Number(v) })} />
                  <div>
                    <AdminInput label="Discount %" type="number" value={String(editing.discount_percent ?? '')} onChange={(v) => setEditing({ ...editing, discount_percent: Number(v) })} />
                    <button
                      type="button"
                      onClick={() => {
                        const price = Number(editing.price);
                        const oldPrice = Number(editing.old_price);
                        const discount = oldPrice > price && price > 0 ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;
                        setEditing({ ...editing, discount_percent: discount });
                      }}
                      className="mt-2 text-xs font-bold text-flame-600 hover:text-flame-700"
                    >
                      Calculate from prices
                    </button>
                  </div>
                </div>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-neutral-500">Category</span>
                  <select
                    value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                    className="w-full rounded-xl border-2 border-neutral-200 px-4 py-2.5 text-sm outline-none focus:border-flame-500"
                  >
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-neutral-500">
                    Image URLs (one per line)
                  </span>
                  <textarea
                    value={editing.images_text}
                    onChange={(e) => setEditing({ ...editing, images_text: e.target.value })}
                    rows={3}
                    dir="ltr"
                    placeholder="https://..."
                    className="w-full rounded-xl border-2 border-neutral-200 px-4 py-2.5 text-xs outline-none focus:border-flame-500"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-neutral-500">
                    <Link2 size={12} /> Description media links (one per line)
                  </span>
                  <textarea
                    value={editing.media_text}
                    onChange={(e) => setEditing({ ...editing, media_text: e.target.value })}
                    rows={3}
                    dir="ltr"
                    placeholder="Image, video, YouTube or Vimeo link — one per line"
                    className="w-full rounded-xl border-2 border-neutral-200 px-4 py-2.5 text-xs outline-none focus:border-flame-500"
                  />
                  <span className="mt-1 block text-[11px] text-neutral-400">
                    Image links show as pictures; direct video, YouTube and Vimeo links become playable players inside the description.
                  </span>
                </label>
                <div className="flex flex-wrap gap-4">
                  {([
                    ['featured', 'Featured'], ['bestseller', 'Best Seller'],
                    ['new_arrival', 'New'],
                  ] as const).map(([key, label]) => (
                    <label key={key} className="flex items-center gap-2 text-sm font-semibold text-neutral-700">
                      <input
                        type="checkbox"
                        checked={!!editing[key]}
                        onChange={(e) => setEditing({ ...editing, [key]: e.target.checked })}
                        className="h-4 w-4 accent-orange-600"
                      />
                      {label}
                    </label>
                  ))}
                </div>
                <div className={`rounded-2xl border p-4 transition ${editing.flash_deal ? 'animate-glow border-flame-300 bg-orange-50' : 'border-neutral-100 bg-neutral-50'}`}>
                  {/* flash deal control */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Zap size={18} className="text-flame-600" />
                      <div>
                        <p className="text-sm font-black text-ink">Flash Deal Timer</p>
                        <p className="text-xs text-neutral-500">Runs until midnight Dhaka time, then restarts daily</p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={!!editing.flash_deal}
                      onChange={(e) => setEditing({ ...editing, flash_deal: e.target.checked })}
                      className="h-5 w-5 accent-orange-600"
                      aria-label="Enable flash deal timer"
                    />
                  </div>
                  {editing.flash_deal && <Countdown target={nextDhakaMidnight()} className="mt-4" boxClassName="!min-w-[42px] !py-1" />}
                </div>
              </div>

              {/* live preview */}
              <div>
                <p className="mb-3 text-xs font-bold uppercase tracking-wide text-neutral-400">Live Preview</p>
                <div className="overflow-hidden rounded-2xl border border-neutral-100 shadow-sm">
                  <div className="bg-neutral-50">
                    {editing.images_text.split('\n').filter(Boolean)[0] ? (
                      <img src={editing.images_text.split('\n').filter(Boolean)[0]} alt="preview" className="aspect-square w-full object-cover" />
                    ) : (
                      <div className="flex aspect-square items-center justify-center text-neutral-300">Image preview</div>
                    )}
                  </div>
                  <div className="space-y-1 p-4">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-flame-600">{editing.category}</span>
                    <p className="clamp-2 text-sm font-bold text-ink">{editing.name || 'Product name'}</p>
                    <p className="text-lg font-black text-ink">৳{Number(editing.price || 0).toLocaleString()}</p>
                    {editing.old_price ? <p className="text-xs text-neutral-400 line-through">৳{Number(editing.old_price).toLocaleString()}</p> : null}
                    {Number(editing.discount_percent) > 0 && (
                      <span className="inline-block rounded-full bg-gradient-flame px-2 py-0.5 text-[10px] font-bold text-white">
                        -{editing.discount_percent}%
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-end gap-3">
              <button onClick={() => setEditing(null)} className="rounded-full bg-neutral-100 px-8 py-3 font-bold text-neutral-600">
                Cancel
              </button>
              <button
                onClick={save} disabled={saving}
                className="flex items-center gap-2 rounded-full bg-gradient-flame px-8 py-3 font-bold text-white disabled:opacity-60"
              >
                {saving && <Loader2 size={16} className="animate-spin" />} Save Product
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function nextDhakaMidnight(): number {
  const now = new Date();
  const dhaka = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Dhaka' }));
  dhaka.setHours(24, 0, 0, 0);
  return dhaka.getTime();
}

function FlagChip({ label }: { label: string }) {
  return <span className="flex h-5 w-5 items-center justify-center rounded-md bg-flame-50 text-[10px] font-bold text-flame-600">{label}</span>;
}

function AdminInput({ label, value, onChange, type = 'text' }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-neutral-500">{label}</span>
      <input
        type={type} value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border-2 border-neutral-200 px-4 py-2.5 text-sm outline-none focus:border-flame-500"
      />
    </label>
  );
}
