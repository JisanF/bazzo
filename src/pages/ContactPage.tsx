import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { ArrowRight, Check, FileText, Loader2, Mail, MapPin, MessageSquare, Paperclip, Phone, X } from 'lucide-react';
import { FUNCTIONS_URL, supabaseAnonKey } from '@/lib/supabase';
import { GlassPane, GlassStyles } from '@/components/GlassPane';

const MAX_FILE = 10 * 1024 * 1024; // 10 MB, same limit as the Telegram function

/** Phone photos are 3-6 MB. Shrink them first so they upload fast on mobile data. */
async function shrinkImage(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d')?.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch {
    return file; // e.g. HEIC the browser cannot decode: send the original
  }
}

const sizeLabel = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export function ContactPage() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ phone: '', message: '' });
  const [sending, setSending] = useState(false);
  const [sendErr, setSendErr] = useState(false);
  const [errMsg, setErrMsg] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileErr, setFileErr] = useState('');
  const [picking, setPicking] = useState(false);
  const [fileLost, setFileLost] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!file || !file.type.startsWith('image/')) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setFileErr('');
    const ok = f.type.startsWith('image/') || f.type === 'video/mp4' || f.type === 'application/pdf';
    if (!ok) {
      setFileErr('Only photos, MP4 videos and PDF files are allowed.');
      return;
    }
    setPicking(true);
    const small = await shrinkImage(f);
    setPicking(false);
    if (small.size > MAX_FILE) {
      setFileErr('This file is larger than 10 MB.');
      return;
    }
    setFile(small);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    setSendErr(false);
    setErrMsg('');
    try {
      const body = new FormData();
      body.append('phone', form.phone);
      body.append('message', form.message);
      if (file) body.append('file', file, file.name);
      // No Content-Type header: the browser adds the multipart boundary itself.
      const res = await fetch(`${FUNCTIONS_URL}/support-message`, {
        method: 'POST',
        headers: { apikey: supabaseAnonKey },
        body,
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d?.error || `Server error ${res.status}`);
      }
      const data = await res.json().catch(() => ({}));
      setFileLost(Boolean(file) && data?.fileSent === false);
      setSent(true);
    } catch (err) {
      setSendErr(true);
      setErrMsg(err instanceof Error ? err.message : 'Network error');
    } finally {
      setSending(false);
    }
  };

  const tiles = [
    { icon: Mail, title: 'Email', value: 'bazzobd@gmail.com', href: 'mailto:bazzobd@gmail.com' },
    {
      icon: MapPin,
      title: 'Address',
      value: 'Press Club Khulna, Khulna, Bangladesh',
      href: 'https://www.google.com/maps/search/?api=1&query=Khulna+Press+Club',
    },
  ];

  return (
    <div className="relative isolate overflow-hidden">
      <GlassStyles />
      {/* soft orange light behind the glass, so the blur has something to bend */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(520px 320px at 10% 6%,rgba(251,124,60,.30),transparent 70%),radial-gradient(480px 380px at 95% 38%,rgba(253,186,116,.40),transparent 70%),radial-gradient(420px 300px at 28% 96%,rgba(249,106,31,.18),transparent 70%)',
        }}
      />

      <div className="mx-auto max-w-5xl px-4 py-12 md:py-16">
        <h1 className="text-4xl font-black text-ink md:text-5xl">Contact Us</h1>
        <p className="mt-2 text-neutral-600">We would love to hear from you.</p>

        <div className="mt-8 grid gap-5 md:mt-10 md:grid-cols-5 md:gap-6">
          {/* message form: big pane, no tilt so typing stays steady */}
          <div className="relative overflow-hidden rounded-[28px] border border-white/15 bg-[#0d0d12] shadow-2xl md:col-span-3">
            {/* soft orange light blobs behind the glass */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(280px 240px at 12% 8%,rgba(249,115,22,.60),transparent 70%),radial-gradient(300px 280px at 100% 45%,rgba(251,146,60,.38),transparent 70%),radial-gradient(260px 240px at 25% 100%,rgba(234,88,12,.50),transparent 70%)',
              }}
            />
            <form onSubmit={submit} className="relative m-3 rounded-[22px] border border-white/15 bg-white/[0.04] p-6 sm:p-8">
              <h2 className="text-center text-3xl font-black text-white sm:text-4xl">Get in Touch</h2>
              <p className="mt-2 text-center text-sm text-white/70">Send us a message and we will reply soon</p>
              {sent ? (
                <div className="mt-6 rounded-2xl bg-white/10 p-5 text-sm font-semibold text-emerald-300" role="status">
                  <p className="flex items-start gap-3">
                    <Check size={18} className="mt-0.5 shrink-0" />
                    Thank you! We will get back to you soon.
                  </p>
                  {fileLost && (
                    <p className="mt-2 pl-[30px] text-xs font-medium text-white/70">
                      Your message arrived, but the file could not be attached. Send it on WhatsApp if needed.
                    </p>
                  )}
                </div>
              ) : (
                <div className="mt-8 space-y-6">
                  <label className="flex items-center gap-3 border-b-2 border-white/40 pb-3 transition-colors focus-within:border-orange-400">
                    <Phone size={20} className="shrink-0 text-white/80" />
                    <input
                      required
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      dir="ltr"
                      placeholder="Phone number"
                      aria-label="Phone number"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="bare-field min-w-0 flex-1 border-0 bg-transparent text-base text-white outline-none placeholder:text-white/70"
                    />
                  </label>
                  <label className="flex items-start gap-3 border-b-2 border-white/40 pb-3 transition-colors focus-within:border-orange-400">
                    <MessageSquare size={20} className="mt-0.5 shrink-0 text-white/80" />
                    <textarea
                      required
                      rows={4}
                      maxLength={1000}
                      placeholder="Your message..."
                      aria-label="Your message"
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="min-w-0 flex-1 resize-none !rounded-none !border-0 !bg-transparent p-0 text-base text-white outline-none placeholder:text-white/70"
                    />
                  </label>

                  {/* optional photo / video / PDF */}
                  {file ? (
                    <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-2.5 pr-3">
                      {preview ? (
                        <img src={preview} alt="" onError={() => setPreview(null)} className="h-11 w-11 shrink-0 rounded-xl object-cover" />
                      ) : (
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-orange-300">
                          <FileText size={20} />
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-white" dir="ltr">{file.name}</span>
                        <span className="block text-xs text-white/60">{sizeLabel(file.size)}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setFile(null)}
                        aria-label="Remove file"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-white/30 px-4 py-3 text-sm font-semibold text-white/80 transition hover:border-orange-400 hover:text-white focus-within:ring-2 focus-within:ring-orange-400">
                      <input ref={fileRef} type="file" accept="image/*,video/mp4,application/pdf" onChange={pick} className="sr-only" />
                      {picking ? <Loader2 size={16} className="animate-spin" /> : <Paperclip size={16} />}
                      Add a photo or file (optional)
                    </label>
                  )}
                  {fileErr && (
                    <p className="text-xs font-semibold text-red-300" role="alert">{fileErr}</p>
                  )}

                  {sendErr && (
                    <p className="rounded-xl bg-red-500/20 px-4 py-3 text-sm font-semibold text-red-200" role="alert">
                      Could not send the message{errMsg ? `: ${errMsg}` : ''}. Please try again.
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={sending || picking}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-flame py-4 text-lg font-bold text-white transition duration-150 hover:brightness-110 active:scale-[.98] disabled:opacity-60"
                  >
                    {sending ? <Loader2 size={18} className="animate-spin" /> : null}
                    Send Message
                    {!sending && <ArrowRight size={20} />}
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* contact tiles: small panes that tilt toward the mouse on desktop */}
          <div className="space-y-5 md:col-span-2 md:space-y-6">
            {tiles.map((c) => (
              <GlassPane key={c.title} tilt={9}>
                <a
                  href={c.href}
                  target={c.href.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer"
                  className="flex items-center gap-4 rounded-[24px] p-5 outline-none focus-visible:ring-2 focus-visible:ring-flame-500"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-flame-600 shadow-sm [&_svg]:h-5 [&_svg]:w-5">
                    <c.icon />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-neutral-500">{c.title}</span>
                    <span className="block break-words font-semibold text-ink" dir="ltr">{c.value}</span>
                  </span>
                </a>
              </GlassPane>
            ))}
          </div>

          {/* map with a glowing outline */}
          <div className="relative overflow-hidden rounded-[28px] border-2 border-orange-400/60 bg-[#0d0d12] p-2 shadow-[0_0_24px_rgba(249,115,22,.25)] md:col-span-5">
            <iframe
              title="Press Club Khulna map"
              src="https://www.google.com/maps?q=Khulna+Press+Club&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block h-64 w-full rounded-[20px] border-0 sm:h-80"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default ContactPage;
