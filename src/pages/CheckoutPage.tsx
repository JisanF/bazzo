import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useSettings } from '../hooks/useSettings';
import { formatTaka } from '../lib/constants';
import { DISTRICTS } from '../lib/types';
import { FUNCTIONS_URL } from '../lib/supabase';
import { Banknote, Smartphone, Upload, CheckCircle2, Loader2, ArrowLeft } from 'lucide-react';

const PAY_METHODS = [
  { id: 'cod', label: 'Cash on Delivery', bn: 'ক্যাশ অন ডেলিভারি' },
  { id: 'bkash', label: 'bKash (Send Money)', bn: 'বিকাশ (সেন্ড মানি)' },
  { id: 'nagad', label: 'Nagad (Send Money)', bn: 'নগদ (সেন্ড মানি)' },
  { id: 'rocket', label: 'Rocket (Send Money)', bn: 'রকেট (সেন্ড মানি)' },
] as const;

export function CheckoutPage() {
  const { tr, cart, clearCart, deliveryCharge, lang } = useStore();
  const settings = useSettings();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customer_name: '', phone: '', address: '', district: 'Khulna', note: '',
  });
  const [payment, setPayment] = useState<'cod' | 'bkash' | 'nagad' | 'rocket'>('cod');
  const [trxId, setTrxId] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [placedCode, setPlacedCode] = useState('');

  const subtotal = useMemo(() => cart.reduce((s, i) => s + i.price * i.quantity, 0), [cart]);
  const delivery = cart.length ? deliveryCharge(form.district) : 0;
  const total = subtotal + delivery;
  const isManual = payment !== 'cod';

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!form.customer_name.trim()) return setError('Please enter your full name');
    if (!/^01[3-9]\d{8}$/.test(form.phone.replace(/[\s-]/g, ''))) {
      return setError('Please enter a valid 11-digit mobile number (e.g. 01712345678)');
    }
    if (!form.address.trim()) return setError('Please enter your full address');
    if (isManual && !trxId.trim()) return setError('Please enter the Transaction ID (TrxID) after sending money');

    setPlacing(true);
    try {
      const res = await fetch(`${FUNCTIONS_URL}/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          items: cart.map((i) => ({ id: i.id, name: i.name, price: i.price, quantity: i.quantity })),
          subtotal, delivery_charge: delivery, total,
          payment_method: payment,
          trx_id: isManual ? trxId : null,
          screenshot_url: screenshotUrl || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to place order');
      setPlacedCode(data.order_code);
      clearCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setPlacing(false);
    }
  };

  if (placedCode) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:py-24">
        <CheckCircle2 size={80} className="mx-auto text-mint-500" />
        <h1 className="mt-6 text-3xl font-black text-ink">{tr('orderPlaced')}</h1>
        <p className="mt-3 text-neutral-500">
          {lang === 'bn'
            ? 'আমরা আপনার অর্ডার পেয়েছি। শীঘ্রই আমরা কল করে নিশ্চিত করব।'
            : 'We have received your order. We will call you shortly to confirm.'}
        </p>
        <div className="mx-auto mt-6 w-fit rounded-2xl bg-neutral-50 px-8 py-4">
          <p className="text-xs font-bold uppercase tracking-wider text-neutral-400">Order ID</p>
          <p className="mt-1 text-2xl font-black text-flame-600">{placedCode}</p>
        </div>
        <p className="mt-4 text-sm text-neutral-500">
          {lang === 'bn' ? 'এই নম্বর সংরক্ষণ করুন, অর্ডার ট্র্যাক করতে কাজে লাগবে।' : 'Save this ID — you can use it to track your order.'}
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/track" className="rounded-full bg-gradient-flame px-8 py-3 font-bold text-white">
            {tr('trackOrder')}
          </Link>
          <Link to="/shop" className="rounded-full bg-neutral-100 px-8 py-3 font-bold text-ink">
            {tr('continueShopping')}
          </Link>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="text-2xl font-black text-ink">{tr('cartEmpty')}</h1>
        <button onClick={() => navigate('/shop')} className="mt-6 rounded-full bg-gradient-flame px-8 py-3 font-bold text-white">
          {tr('continueShopping')}
        </button>
      </div>
    );
  }

  const payNumber =
    payment === 'bkash' ? settings.bkash_number :
    payment === 'nagad' ? settings.nagad_number :
    payment === 'rocket' ? settings.rocket_number : '';

  return (
    <div className="mx-auto max-w-8xl px-4 py-10">
      <button onClick={() => navigate('/cart')} className="mb-6 flex items-center gap-2 text-sm font-semibold text-neutral-500 hover:text-flame-600">
        <ArrowLeft size={16} /> Back to Cart
      </button>
      <h1 className="mb-8 text-3xl font-black text-ink">{tr('checkout')}</h1>

      <form onSubmit={placeOrder} className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* delivery info */}
          <section className="rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm sm:p-6">
            <h2 className="mb-5 text-lg font-black text-ink">1. Delivery Information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full Name" required>
                <input
                  value={form.customer_name} onChange={(e) => set('customer_name', e.target.value)}
                  placeholder="e.g. Md. Rahim Uddin"
                  className="input"
                />
              </Field>
              <Field label="Phone Number" required>
                <input
                  value={form.phone} onChange={(e) => set('phone', e.target.value)}
                  placeholder="01XXXXXXXXX" inputMode="tel" dir="ltr"
                  className="input"
                />
              </Field>
              <Field label="District" required>
                <select value={form.district} onChange={(e) => set('district', e.target.value)} className="input">
                  {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </Field>
              <Field label="Full Address" required className="sm:col-span-2">
                <textarea
                  value={form.address} onChange={(e) => set('address', e.target.value)}
                  placeholder="House, road, area, thana..."
                  rows={2}
                  className="input resize-none"
                />
              </Field>
              <Field label="Order Note (optional)" className="sm:col-span-2">
                <input
                  value={form.note} onChange={(e) => set('note', e.target.value)}
                  placeholder="Any special instruction..."
                  className="input"
                />
              </Field>
            </div>
          </section>

          {/* payment */}
          <section className="rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm sm:p-6">
            <h2 className="mb-5 text-lg font-black text-ink">2. Payment Method</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {PAY_METHODS.map((m) => (
                <button
                  key={m.id} type="button"
                  onClick={() => setPayment(m.id)}
                  className={`flex items-center gap-3 rounded-xl border-2 p-4 text-left transition ${
                    payment === m.id ? 'border-flame-500 bg-flame-50' : 'border-neutral-100 hover:border-neutral-300'
                  }`}
                >
                  {m.id === 'cod'
                    ? <Banknote size={22} className={payment === m.id ? 'text-flame-600' : 'text-neutral-400'} />
                    : <Smartphone size={22} className={payment === m.id ? 'text-flame-600' : 'text-neutral-400'} />}
                  <div>
                    <p className="text-sm font-bold text-ink">{lang === 'bn' ? m.bn : m.label}</p>
                    {m.id === 'cod' && <p className="text-xs text-neutral-400">Pay when you receive</p>}
                  </div>
                </button>
              ))}
            </div>

            {isManual && (
              <div className="mt-5 rounded-2xl bg-neutral-50 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-ink">
                      Send Money to <span className="text-flame-600">{payNumber}</span>
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                      {payment === 'bkash' ? 'bKash' : payment === 'nagad' ? 'Nagad' : 'Rocket'} Personal account.
                      Send <strong>৳{total.toLocaleString()}</strong> using the "Send Money" option, then enter the TrxID below.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => { navigator.clipboard.writeText(payNumber); }}
                    className="rounded-full bg-gradient-flame px-5 py-2 text-xs font-bold text-white"
                  >
                    Copy Number
                  </button>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field label="Transaction ID (TrxID)" required>
                    <input
                      value={trxId} onChange={(e) => setTrxId(e.target.value)}
                      placeholder="e.g. 9F7HK2LM" dir="ltr" className="input"
                    />
                  </Field>
                  <Field label="Screenshot URL (optional)">
                    <div className="flex items-center gap-2">
                      <Upload size={16} className="shrink-0 text-neutral-400" />
                      <input
                        value={screenshotUrl} onChange={(e) => setScreenshotUrl(e.target.value)}
                        placeholder="Paste image link" dir="ltr" className="input"
                      />
                    </div>
                  </Field>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* summary — sticky place-order bar on mobile */}
        <aside className="h-fit rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm sm:p-6 lg:sticky lg:top-40">
          <h2 className="text-lg font-black text-ink">3. Order Summary</h2>
          <div className="mt-4 max-h-56 space-y-3 overflow-y-auto pr-1">
            {cart.map((i) => (
              <div key={i.id} className="flex items-center justify-between gap-3 text-sm">
                <span className="clamp-2 flex-1 font-medium text-neutral-700">{i.name} × {i.quantity}</span>
                <span className="shrink-0 font-bold">{formatTaka(i.price * i.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-2 border-t border-neutral-100 pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-500">{tr('subtotalLabel')}</span>
              <span className="font-bold">{formatTaka(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">{tr('delivery')} ({form.district})</span>
              <span className="font-bold">{formatTaka(delivery)}</span>
            </div>
            <div className="flex justify-between pt-2 text-lg">
              <span className="font-bold">{tr('total')}</span>
              <span className="font-black text-flame-600">{formatTaka(total)}</span>
            </div>
          </div>

          {error && (
            <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{error}</p>
          )}

          <button
            type="submit" disabled={placing}
            className="sticky bottom-4 z-10 mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-flame py-4 font-bold text-white shadow-lg shadow-orange-500/30 transition hover:opacity-90 active:scale-[0.98] disabled:opacity-60 lg:py-3.5 lg:shadow-none"
          >
            {placing ? <Loader2 size={18} className="animate-spin" /> : <>{tr('placeOrder')} • {formatTaka(total)}</>}
          </button>
          <p className="mt-3 text-center text-xs text-neutral-400">
            {lang === 'bn' ? 'অর্ডার করার আগে তথ্য যাচাই করুন' : 'Please verify your information before placing the order'}
          </p>
        </aside>
      </form>
    </div>
  );
}

function Field({ label, required, className = '', children }: { label: string; required?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-neutral-500">
        {label} {required && <span className="text-flame-600">*</span>}
      </span>
      {children}
    </label>
  );
}
