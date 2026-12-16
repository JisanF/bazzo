
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Check, FileText, Loader2, Mail, MapPin, Paperclip, Send, X } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { FUNCTIONS_URL, supabaseAnonKey } from '@/lib/supabase';
import { GlassPane, GlassStyles } from '@/components/GlassPane';
import { Reveal } from '@/components/Reveal';

const MAX_FILE = 10 * 1024 * 1024;

// Premium pearl liquid-glass button
const CONTACT_LIQUID_BUTTON = {
  backgroundImage: `
    radial-gradient(120% 100% at 15% 0%, rgba(255,255,255,1), transparent 55%),
    radial-gradient(100% 100% at 90% 100%, rgba(190,215,255,.65), transparent 60%),
    linear-gradient(135deg, #fdfefe, #e9edf5 48%, #ffffff)
  `,
  backgroundSize: '160% 160%, 150% 150%, 100% 100%',
  boxShadow: `
    inset 0 1.5px 2px rgba(255,255,255,1),
    inset 0 -8px 16px rgba(160,175,200,.16),
    inset 0 0 0 1px rgba(255,255,255,.9),
    0 8px 24px rgba(100,120,150,.18)
  `,
  color: '#252936',
  textShadow: '0 1px 1px rgba(255,255,255,.8)',
};

async function shrinkImage(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;

  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);

    canvas.getContext('2d')?.drawImage(
      bmp,
      0,
      0,
      canvas.width,
      canvas.height
    );

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.82)
    );

    if (!blob || blob.size >= file.size) return file;

    return new File(
      [blob],
      file.name.replace(/\.[^.]+$/, '') + '.jpg',
      { type: 'image/jpeg' }
    );
  } catch {
    return file;
  }
}

const sizeLabel = (n: number) =>
  n >= 1024 * 1024
    ? `${(n / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(n / 1024))} KB`;

export function ContactPage() {
  const { lang } = useStore();
  const bn = lang === 'bn';

  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ phone: '', message: '' });
  const [sending, setSending] = useState(false);
  const [sendErr, setSendErr] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileErr, setFileErr] = useState('');
  const [picking, setPicking] = useState(false);
  const [fileLost, setFileLost] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);

  // Image preview
  useEffect(() => {
    if (!file || !file.type.startsWith('image/')) {
      setPreview(null);
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  // File selection
  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';

    if (!f) return;

    setFileErr('');

    const ok =
      f.type.startsWith('image/') ||
      f.type === 'video/mp4' ||
      f.type === 'application/pdf';

    if (!ok) {
      setFileErr(
        bn
          ? 'শুধু ছবি, MP4 ভিডিও বা PDF দেওয়া যাবে।'
          : 'Only photos, MP4 videos and PDF files are allowed.'
      );
      return;
    }

    setPicking(true);

    try {
      const small = await shrinkImage(f);

      if (small.size > MAX_FILE) {
        setFileErr(
          bn
            ? 'ফাইল ১০ MB এর বেশি বড়।'
            : 'This file is larger than 10 MB.'
        );
        return;
      }

      setFile(small);
    } finally {
      setPicking(false);
    }
  };

  // Message submission
  const submit = async (e: FormEvent) => {
    e.preventDefault();

    setSending(true);
    setSendErr(false);

    try {
      const body = new FormData();

      body.append('phone', form.phone);
      body.append('message', form.message);

      if (file) {
        body.append('file', file, file.name);
      }

      const res = await fetch(`${FUNCTIONS_URL}/support-message`, {
        method: 'POST',
        headers: { apikey: supabaseAnonKey },
        body,
      });

      if (!res.ok) throw new Error('send failed');

      const data = await res.json().catch(() => ({}));

      setFileLost(Boolean(file) && data?.fileSent === false);
      setSent(true);
    } catch {
      setSendErr(true);
    } finally {
      setSending(false);
    }
  };

  const tiles = [
    {
      icon: Mail,
      title: 'Email',
      value: 'bazzobd@gmail.com',
      href: 'mailto:bazzobd@gmail.com',
    },
    {
      icon: MapPin,
      title: bn ? 'ঠিকানা' : 'Address',
      value: 'Press Club Khulna, Khulna, Bangladesh',
      href: 'https://www.google.com/maps/search/?api=1&query=Khulna+Press+Club',
    },
  ];

  return (
    <div className="relative isolate overflow-hidden">
      <GlassStyles />

      {/* Ambient background lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background: `
            radial-gradient(520px 320px at 10% 6%, rgba(251,124,60,.25), transparent 70%),
            radial-gradient(480px 380px at 95% 38%, rgba(253,186,116,.32), transparent 70%),
            radial-gradient(420px 300px at 28% 96%, rgba(249,106,31,.14), transparent 70%)
          `,
        }}
      />

      <div className="mx-auto max-w-5xl px-4 py-12 md:py-16">

        {/* Heading */}
        <Reveal variant="pop">
          <h1 className="text-4xl font-black text-ink md:text-5xl">
            {bn ? 'যোগাযোগ করুন' : 'Contact Us'}
          </h1>

          <p className="mt-2 text-neutral-600">
            {bn
              ? 'আমরা আপনার কথা শুনতে চাই।'
              : 'We would love to hear from you.'}
          </p>
        </Reveal>

        <div className="mt-8 grid gap-5 md:mt-10 md:grid-cols-5 md:gap-6">

          {/* Message Form */}
          <Reveal
            variant="fade"
            delay={100}
            className="md:col-span-3"
          >
            <GlassPane>
              <form onSubmit={submit} className="p-5 sm:p-7">

                <h2 className="text-lg font-black text-ink">
                  {bn ? 'মেসেজ পাঠান' : 'Send us a Message'}
                </h2>

                {sent ? (
                  <div
                    className="mt-6 rounded-2xl bg-mint-500/10 p-5 text-sm font-semibold text-mint-600"
                    role="status"
                  >
                    <p className="flex items-start gap-3">
                      <Check size={18} className="mt-0.5 shrink-0" />

                      {bn
                        ? 'ধন্যবাদ! আমরা শীঘ্রই যোগাযোগ করব।'
                        : 'Thank you! We will get back to you soon.'}
                    </p>

                    {fileLost && (
                      <p className="mt-2 pl-[30px] text-xs font-medium text-neutral-600">
                        {bn
                          ? 'মেসেজ পৌঁছেছে, কিন্তু ফাইলটি যুক্ত হয়নি। দরকার হলে WhatsApp-এ পাঠান।'
                          : 'Your message arrived, but the file could not be attached. Send it on WhatsApp if needed.'}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="mt-5 space-y-4">

                    {/* Phone */}
                    <input
                      required
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      dir="ltr"
                      placeholder={bn ? 'ফোন নম্বর' : 'Phone number'}
                      aria-label={bn ? 'ফোন নম্বর' : 'Phone number'}
                      value={form.phone}
                      onChange={(e) =>
                        setForm({ ...form, phone: e.target.value })
                      }
                      className="input bg-white/75"
                    />

                    {/* Message */}
                    <textarea
                      required
                      rows={5}
                      maxLength={1000}
                      placeholder={bn ? 'আপনার বার্তা...' : 'Your message...'}
                      aria-label={bn ? 'আপনার বার্তা' : 'Your message'}
                      value={form.message}
                      onChange={(e) =>
                        setForm({ ...form, message: e.target.value })
                      }
                      className="input resize-none bg-white/75"
                    />

                    {/* File attachment */}
                    {file ? (
                      <div className="flex items-center gap-3 rounded-2xl bg-white/75 p-2.5 pr-3">

                        {preview ? (
                          <img
                            src={preview}
                            alt=""
                            onError={() => setPreview(null)}
                            className="h-11 w-11 shrink-0 rounded-xl object-cover"
                          />
                        ) : (
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-flame-50 text-flame-600">
                            <FileText size={20} />
                          </span>
                        )}

                        <span className="min-w-0 flex-1">
                          <span
                            className="block truncate text-sm font-semibold text-ink"
                            dir="ltr"
                          >
                            {file.name}
                          </span>

                          <span className="block text-xs text-neutral-500">
                            {sizeLabel(file.size)}
                          </span>
                        </span>

                        <button
                          type="button"
                          onClick={() => setFile(null)}
                          aria-label={bn ? 'ফাইল সরান' : 'Remove file'}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-neutral-500 transition hover:bg-white hover:text-ink"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ) : (
                      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-flame-200 bg-white/60 px-4 py-3 text-sm font-semibold text-flame-700 transition hover:border-flame-400 focus-within:ring-2 focus-within:ring-flame-500">

                        <input
                          ref={fileRef}
                          type="file"
                          accept="image/*,video/mp4,application/pdf"
                          onChange={pick}
                          className="sr-only"
                        />

                        {picking ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Paperclip size={16} />
                        )}

                        {bn
                          ? 'ছবি বা ফাইল যোগ করুন (ঐচ্ছিক)'
                          : 'Add a photo or file (optional)'}
                      </label>
                    )}

                    {/* File error */}
                    {fileErr && (
                      <p
                        className="text-xs font-semibold text-red-600"
                        role="alert"
                      >
                        {fileErr}
                      </p>
                    )}

                    {/* Submission error */}
                    {sendErr && (
                      <p
                        className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600"
                        role="alert"
                      >
                        {bn
                          ? 'মেসেজ পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।'
                          : 'Could not send the message. Please try again.'}
                      </p>
                    )}

                    {/* Pearl Liquid Glass Button */}
                    <button
                      type="submit"
                      disabled={sending || picking}
                      className="liquid-btn flex w-full min-w-0 items-center justify-center gap-3 rounded-full px-6 py-4 text-base font-bold transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
                      style={CONTACT_LIQUID_BUTTON}
                    >
                      {sending ? (
                        <Loader2 size={18} className="animate-spin" />
                      ) : (
                        <Send size={18} />
                      )}

                      {sending
                        ? bn ? 'পাঠানো হচ্ছে...' : 'Sending...'
                        : bn ? 'পাঠান' : 'Send Message'}
                    </button>

                  </div>
                )}
              </form>
            </GlassPane>
          </Reveal>

          {/* Contact Information */}
          <div className="space-y-5 md:col-span-2 md:space-y-6">

            {tiles.map((c, i) => (
              <Reveal
                key={c.title}
                variant="pop"
                delay={200 + i * 150}
              >
                <GlassPane tilt={9}>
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
                      <span className="block text-xs font-semibold text-neutral-500">
                        {c.title}
                      </span>

                      <span
                        className="block break-words font-semibold text-ink"
                        dir="ltr"
                      >
                        {c.value}
                      </span>
                    </span>
                  </a>
                </GlassPane>
              </Reveal>
            ))}

          </div>

          {/* Map */}
          <Reveal
            variant="zoom"
            delay={350}
            className="md:col-span-5"
          >
            <GlassPane glow className="p-1.5">
              <iframe
                title="Press Club Khulna map"
                src="https://www.google.com/maps?q=Khulna+Press+Club&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="block h-64 w-full rounded-[20px] border-0 outline-none sm:h-80"
              />
            </GlassPane>
          </Reveal>

        </div>
      </div>
    </div>
  );
}

export default ContactPage;
