import { getClientInfo, loadClientInfo } from '../lib/clientInfo';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useSettings } from '../hooks/useSettings';
import { formatTaka } from '../lib/constants';
import { DISTRICTS } from '../lib/types';
import { FUNCTIONS_URL, supabaseAnonKey, supabase } from '../lib/supabase';
import { ArrowLeft, Upload, X, Minus, Plus, Trash2 } from 'lucide-react';
import { BkashMark, NagadMark } from '../components/BrandIcons';
import { CheckoutTrustBadges } from '../components/TrustBadges';
import { GlowButton, GLOW } from '../components/GlowButton';
import { SlideToSend } from '../components/SlideToSend';

const PAY_METHODS = [
  { id: 'cod', label: 'Cash on Delivery' },
  { id: 'bkash', label: 'BKash (recommended)' },
  { id: 'nagad', label: 'Nagad' },
] as const;

const MAX_SCREENSHOT_BYTES = 4 * 1024 * 1024;
const ALLOWED_SCREENSHOT_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

type PaymentMethod = (typeof PAY_METHODS)[number]['id'];

type ScreenshotUpload = {
  base64: string;
  mime: string;
  name: string;
  preview: string;
};

/* Resize + re-encode the screenshot in the browser so a phone photo becomes a
   small JPEG. Keeps the upload fast on mobile data. */
function compressScreenshot(file: File): Promise<{ base64: string; mime: string; preview: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl !== 'string' || dataUrl.indexOf(',') < 0) {
        reject(new Error('read-failed'));
        return;
      }
      const img = new Image();
      img.onload = () => {
        const maxSide = 1000;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          // canvas unavailable: fall back to the original bytes (already size-checked)
          resolve({ base64: dataUrl.slice(dataUrl.indexOf(',') + 1), mime: file.type, preview: dataUrl });
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.7);
        resolve({ base64: compressed.slice(compressed.indexOf(',') + 1), mime: 'image/jpeg', preview: compressed });
      };
      img.onerror = () => {
        // undecodable but allowed type: send original bytes (already size-checked)
        resolve({ base64: dataUrl.slice(dataUrl.indexOf(',') + 1), mime: file.type, preview: dataUrl });
      };
      img.src = dataUrl;
    };
    reader.onerror = () => reject(new Error('read-failed'));
    reader.readAsDataURL(file);
  });
}

export function CheckoutPage() {
  const { tr, cart, clearCart, updateQty, removeFromCart } = useStore();
  const settings = useSettings();
  const navigate = useNavigate();

  const [form, setForm] = useState({ phone: '', address: '', district: 'Dhaka', note: '' });
  const [payment, setPayment] = useState<PaymentMethod>('bkash');
  const [screenshot, setScreenshot] = useState<ScreenshotUpload | null>(null);
  const [reading, setReading] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [placedCode, setPlacedCode] = useState('');
  // `sent` = the customer already slid the button: show the thank-you screen at once while the order finishes saving.
  const [sent, setSent] = useState(false);
  useEffect(() => { void loadClientInfo(); }, []); // warm up: device + place for the Telegram message
  const mounted = useRef(true);
  const errorRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    mounted.current = true;
    // If an order failed after the customer left this page, tell them now.
    try {
      const failed = localStorage.getItem('bazzo_order_error');
      if (failed) {
        localStorage.removeItem('bazzo_order_error');
        setError(`Your last order was not placed: ${failed}`);
      }
    } catch { /* storage unavailable */ }
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    if (!sent) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [sent]);

  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.quantity, 0), [cart]);
  const delivery = 0;
  const total = subtotal;
  const isManual = payment !== 'cod';

  const set = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const handleScreenshot = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');

    if (!ALLOWED_SCREENSHOT_TYPES.includes(file.type)) {
      setScreenshot(null);
      setError('Please upload a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_SCREENSHOT_BYTES) {
      setScreenshot(null);
      setError('Payment screenshot must be smaller than 4 MB.');
      return;
    }

    setReading(true);
    compressScreenshot(file)
      .then((shot) => setScreenshot({ ...shot, name: file.name }))
      .catch(() => setError('Could not read the payment screenshot. Please try again.'))
      .finally(() => setReading(false));
  };

  // Save a "left checkout" draft once the customer has typed a real phone + address and stopped for a few seconds.
  // The server messages you on Telegram only if no order follows within 20 minutes.
  useEffect(() => {
    if (sent || placing) return;
    const phone = form.phone.replace(/[\s-]/g, '');
    if (!/^01[3-9]\d{8}$/.test(phone) || form.address.trim().length < 10 || cart.length === 0) return;
    const timer = setTimeout(async () => {
      try {
        const info = await getClientInfo();
        await fetch(`${FUNCTIONS_URL}/checkout-draft`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: supabaseAnonKey },
          body: JSON.stringify({
            phone, address: form.address, district: form.district,
            items: cart.map((item) => ({ id: item.id, quantity: item.quantity })),
            device: info.device, location: info.location,
          }),
          keepalive: true,
        });
      } catch { /* best effort, never bother the customer */ }
    }, 8000);
    return () => clearTimeout(timer);
  }, [form.phone, form.address, form.district, cart, sent, placing]);

  const formRef = useRef<HTMLFormElement>(null);

  // Called when the black circle reaches the end. Returns false to snap it back.
  const sendBySlide = () => {
    const f = formRef.current;
    if (!f) return false;
    if (!f.checkValidity()) {
      f.reportValidity();
      return false;
    }
    const bad =
      !/^01[3-9]\d{8}$/.test(form.phone.replace(/[\s-]/g, '')) ||
      !form.address.trim() ||
      (isManual && !screenshot);
    f.requestSubmit(); // placeOrder shows its own error messages
    return !bad;
  };

  const placeOrder = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    if (!/^01[3-9]\d{8}$/.test(form.phone.replace(/[\s-]/g, ''))) {
      setError('Please enter a valid 11-digit mobile number (e.g. 01712345678)');
      return;
    }
    if (!form.address.trim()) {
      setError('Please enter your full address');
      return;
    }
    if (isManual && !screenshot) {
      setError('Please upload the payment screenshot after sending the money');
      return;
    }

    setPlacing(true);
    setSent(true); // instant thank-you screen; the order finishes saving in the background
    try {
      // Signed-in customers send their session token so the order is linked to
      // their account and shows up in their order history.
      // Never let a slow session lookup hold the customer: wait at most 2.5s, then order as a guest.
      const session = await Promise.race([
        supabase.auth.getSession().then((r) => r.data.session).catch(() => null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 2500)),
      ]);
      const headers: Record<string, string> = { 'Content-Type': 'application/json', apikey: supabaseAnonKey };
      if (session?.access_token) headers.Authorization = `Bearer ${session.access_token}`;
      const response = await fetch(`${FUNCTIONS_URL}/create-order`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          ...form,
          items: cart.map((item) => ({ id: item.id, name: item.name, price: item.price, quantity: item.quantity })),
          subtotal,
          delivery_charge: delivery,
          total,
          payment_method: payment,
          client_info: await getClientInfo(),
          screenshot_base64: isManual ? screenshot?.base64 : null,
          screenshot_mime: isManual ? screenshot?.mime : null,
        }),
      });
      const data: { order_code?: string; error?: string } = await response.json();
      if (!response.ok || !data.order_code) throw new Error(data.error || 'Failed to place order');
      setPlacedCode(data.order_code);
      clearCart();
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : 'Something went wrong';
      if (mounted.current) {
        setSent(false);
        setError(message);
        setTimeout(() => errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
      } else {
        try { localStorage.setItem('bazzo_order_error', message); } catch { /* storage unavailable */ }
      }
    } finally {
      setPlacing(false);
    }
  };

  if (sent) {
    return (
      <div className="relative mx-auto max-w-2xl overflow-hidden px-4 py-16 text-center sm:py-24">
        <div className="pointer-events-none absolute -left-16 top-10 h-56 w-56 rounded-full bg-orange-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -right-16 bottom-10 h-56 w-56 rounded-full bg-red-200/40 blur-3xl" />
        <div className="relative">
          <div className="animate-glow mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-flame shadow-xl">
            <span role="img" aria-label="Shopping cart" className="cart-drive text-5xl leading-none">🛒</span>
          </div>
          <h1 className="animate-text-glow mt-8 text-3xl font-black text-flame-600 sm:text-4xl">
            Congratulations! 🎉
          </h1>
          <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-neutral-600">
            Your order has been received successfully. Our team will verify it shortly. Thank you for shopping with us! ❤️
          </p>
          <p className="mt-3 text-sm font-semibold text-neutral-500">
            {placedCode ? (
              <span className="text-green-600">✓ Order saved</span>
            ) : (
              <span className="inline-flex items-center gap-2"><span className="h-3 w-3 animate-spin rounded-full border-2 border-orange-300 border-t-orange-600" /> Saving your order…</span>
            )}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/track" className="animate-glow rounded-full border-2 border-flame-500 bg-white px-8 py-3 font-bold text-flame-600 transition hover:bg-flame-50">{tr('trackOrder')}</Link>
            <GlowButton onClick={() => navigate('/shop')} trigger="hover" colors={GLOW.orange} className="w-full sm:w-auto">{tr('continueShopping')}</GlowButton>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="text-2xl font-black text-ink">{tr('cartEmpty')}</h1>
        <GlowButton onClick={() => navigate('/shop')} trigger="hover" colors={GLOW.orange} className="mt-6">{tr('continueShopping')}</GlowButton>
      </div>
    );
  }

  const payNumber = payment === 'bkash' ? settings.bkash_number : payment === 'nagad' ? settings.nagad_number : '';
  return (
    <div className="mx-auto max-w-8xl px-4 py-10">
      <button onClick={() => navigate('/cart')} className="mb-6 flex items-center gap-2 text-sm font-semibold text-neutral-500 hover:text-flame-600"><ArrowLeft size={16} /> Back to Cart</button>
      <h1 className="mb-8 text-3xl font-black text-ink">{tr('checkout')}</h1>

      <div className="mb-6">
        <CheckoutTrustBadges />
      </div>

      <form ref={formRef} onSubmit={placeOrder} className="grid min-w-0 gap-8 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <section className="min-w-0 rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm sm:p-6">
            <h2 className="mb-5 text-lg font-black text-ink">1. Delivery Information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Phone Number" required>
                <input value={form.phone} onChange={(event) => set('phone', event.target.value)} placeholder="01XXXXXXXXX" inputMode="tel" dir="ltr" className="input input-glow" />
              </Field>
              <Field label="District" required>
                <select value={form.district} onChange={(event) => set('district', event.target.value)} className="input input-glow">
                  {DISTRICTS.map((district) => <option key={district} value={district}>{district}</option>)}
                </select>
              </Field>
              <Field label="Full Address" required className="sm:col-span-2">
                <textarea value={form.address} onChange={(event) => set('address', event.target.value)} placeholder="House, road, area, thana..." rows={2} className="input input-glow resize-none" />
              </Field>
              <Field label="Order Note (optional)" className="sm:col-span-2">
                <input value={form.note} onChange={(event) => set('note', event.target.value)} placeholder="Any special instruction..." className="input input-glow" />
              </Field>
            </div>
          </section>

          <section className="min-w-0 rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm sm:p-6">
            <h2 className="mb-5 text-lg font-black text-ink">2. Payment Method</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {PAY_METHODS.map((method) => (
                <button key={method.id} type="button" onClick={() => { setPayment(method.id); setError(''); }} className={`flex items-center gap-3 rounded-xl border-2 p-4 text-left transition ${payment === method.id ? 'border-flame-500 bg-flame-50' : 'border-neutral-100 hover:border-neutral-300'}`}>
                  {method.id === 'cod' ? (
                    <span aria-hidden="true" className="text-2xl leading-none transition-transform duration-300 group-hover:scale-110">💵</span>
                  ) : method.id === 'bkash' ? (
                    <BkashMark />
                  ) : (
                    <NagadMark />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-ink">{method.label}</p>
                    {method.id === 'cod' && <p className="text-xs text-neutral-400">Pay when you receive</p>}
                  </div>
                </button>
              ))}
            </div>

            {payment === 'cod' && (
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-orange-200 bg-orange-50 p-4">
                <span aria-hidden="true" className="text-lg leading-none">⚠️</span>
                <p className="text-xs font-semibold leading-relaxed text-orange-800">
                  Cash on Delivery is only available inside Khulna. Outside Khulna, you may need to pay the courier directly or prepay via bKash/Nagad first.
                </p>
              </div>
            )}

            {isManual && (
              <div className="mt-5 rounded-2xl bg-neutral-50 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-bold text-ink">Send Money to <span className="text-flame-600">{payNumber}</span></p>
                    <p className="mt-1 text-xs leading-relaxed text-neutral-500">Send <strong>৳{total.toLocaleString()}</strong> using the Send Money option, then upload the payment screenshot below.</p>
                  </div>
                  <button type="button" onClick={() => navigator.clipboard.writeText(payNumber)} className="rounded-full bg-gradient-flame px-5 py-2 text-xs font-bold text-white">Copy Number</button>
                </div>
                <div className="mt-4">
                  <Field label="Payment Screenshot" required>
                    <label className={`relative flex cursor-pointer items-center gap-3 overflow-hidden rounded-xl border-2 border-dashed bg-white p-4 transition hover:border-flame-500 ${reading ? 'border-flame-500' : screenshot ? 'border-green-400' : 'border-orange-200'}`}>
                      {reading ? (
                        <span className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-orange-200 border-t-flame-600" />
                      ) : screenshot ? (
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-green-500 text-xs font-black text-white">✓</span>
                      ) : (
                        <Upload size={20} className="shrink-0 text-flame-600" />
                      )}
                      <span className="line-clamp-2 min-w-0 flex-1 break-all text-sm text-neutral-600">
                        {reading ? 'Uploading screenshot…' : screenshot ? `${screenshot.name} — ready` : 'Upload JPG, PNG, or WebP (max 4 MB)'}
                      </span>
                      {reading && <span className="absolute bottom-0 left-0 h-1 w-1/2 animate-[loadingBar_1.1s_ease-in-out_infinite] rounded-full bg-gradient-flame" />}
                      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleScreenshot} className="sr-only" />
                    </label>
                  </Field>
                  {screenshot && (
                    <div className="relative mt-3 w-fit overflow-hidden rounded-xl border border-orange-100 bg-white p-1">
                      <img src={screenshot.preview} alt="Payment screenshot preview" className="max-h-40 max-w-full rounded-lg object-contain" />
                      <button type="button" onClick={() => setScreenshot(null)} className="absolute right-2 top-2 rounded-full bg-white p-1 text-neutral-600 shadow" aria-label="Remove screenshot"><X size={15} /></button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>

        <aside className="h-fit min-w-0 rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm sm:p-6 lg:sticky lg:top-40">
          <h2 className="text-lg font-black text-ink">3. Order Summary</h2>
          <div className="mt-4 max-h-56 space-y-3 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.id} className="flex items-center gap-2 text-sm">
                <span className="clamp-2 flex-1 font-medium text-neutral-700">{item.name} × {item.quantity}</span>
                <span className="shrink-0 font-bold">{formatTaka(item.price * item.quantity)}</span>
                <span className="flex shrink-0 items-center gap-0.5">
                  <button type="button" onClick={() => updateQty(item.id, item.quantity - 1)} className="rounded-full p-1.5 text-neutral-400 transition hover:bg-neutral-100 hover:text-flame-600" aria-label="decrease quantity"><Minus size={18} /></button>
                  <button type="button" onClick={() => updateQty(item.id, item.quantity + 1)} className="rounded-full p-1.5 text-neutral-400 transition hover:bg-neutral-100 hover:text-flame-600" aria-label="increase quantity"><Plus size={18} /></button>
                  <button type="button" onClick={() => removeFromCart(item.id)} className="rounded-full p-1.5 text-neutral-400 transition hover:bg-red-50 hover:text-red-500" aria-label="remove item"><Trash2 size={20} /></button>
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-2 border-t border-neutral-100 pt-4 text-sm">
            <div className="flex justify-between"><span className="text-neutral-500">{tr('subtotalLabel')}</span><span className="font-bold">{formatTaka(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-neutral-500">{tr('delivery')} ({form.district})</span><span className="flex items-center gap-2"><span className="text-xs text-neutral-400 line-through">{formatTaka(120)}</span><span className="animate-text-glow text-sm font-black text-flame-600">(FREE only for <br/> —YOU 🚚)</span></span></div>
            <div className="flex justify-between pt-2 text-lg"><span className="font-bold">{tr('total')}</span><span className="font-black text-flame-600">{formatTaka(total)}</span></div>
          </div>
          {error && <p ref={errorRef} className="mt-4 scroll-mt-32 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{error}</p>}
          <div className="mt-5 lg:sticky lg:bottom-4">
            <SlideToSend variant="flame" hint label={`${tr('placeOrder')} • ${formatTaka(total)}`} busy={placing} disabled={reading} onComplete={sendBySlide} />
          </div>
          <p className="mt-3 text-center text-xs text-neutral-400">Please verify your information before placing the order</p>
        </aside>
      </form>
    </div>
  );
}

function Field({ label, required, className = '', children }: { label: string; required?: boolean; className?: string; children: React.ReactNode }) {
  return <label className={`block ${className}`}><span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-neutral-500">{label} {required && <span className="text-flame-600">*</span>}</span>{children}</label>;
}
