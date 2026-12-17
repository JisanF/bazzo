
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Check, FileText, Loader2, Mail, MapPin, Paperclip, Send, X } from 'lucide-react';
import { FUNCTIONS_URL, supabaseAnonKey } from '@/lib/supabase';
import { GlassPane, GlassStyles } from '@/components/GlassPane';

const MAX_FILE = 10 * 1024 * 1024; // 10 MB
const MAX_WORDS = 150;

const sizeLabel = (n: number) =>
  n >= 1024 * 1024
    ? `${(n / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(n / 1024))} KB`;

const countWords = (value: string) =>
  value.trim() ? value.trim().split(/\s+/).length : 0;

/** Compress phone photos to make uploads faster on mobile data. */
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

  const wordCount = countWords(form.message);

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
    const selected = e.target.files?.[0];
    e.target.value = '';

    if (!selected) return;

    setFileErr('');

    const validType =
      selected.type.startsWith('image/') ||
      selected.type === 'video/mp4' ||
      selected.type === 'application/pdf';

    if (!validType) {
      setFileErr('Only photos, MP4 videos and PDF files are allowed.');
      return;
    }

    if (selected.size > MAX_FILE && !selected.type.startsWith('image/')) {
      setFileErr('This file is larger than 10 MB.');
      return;
    }

    setPicking(true);

    const small = await shrinkImage(selected);

    setPicking(false);

    if (small.size > MAX_FILE) {
      setFileErr('This file is larger than 10 MB.');
      return;
    }

    setFile(small);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();

    if (!/^01[3-9]\d{8}$/.test(form.phone)) {
      setSendErr(true);
      setErrMsg('Enter a valid 11-digit Bangladesh mobile number.');
      return;
    }

    if (wordCount > MAX_WORDS) {
      setSendErr(true);
      setErrMsg('Your message cannot exceed 150 words.');
      return;
    }

    if (file && file.size > MAX_FILE) {
      setSendErr(true);
      setErrMsg('Your file cannot exceed 10 MB.');
      return;
    }

    setSending(true);
    setSendErr(false);
    setErrMsg('');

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

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || `Server error ${res.status}`);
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
    {
      icon: Mail,
      title: 'Email',
      value: 'bazzobd@gmail.com',
      href: 'mailto:bazzobd@gmail.com',
    },
    {
      icon: MapPin,
      title: 'Address',
      value: 'Press Club, Khulna, Bangladesh',
      href: 'https://www.google.com/maps/search/?api=1&query=Khulna+Press+Club',
    },
  ];

  return (
    <div className="relative isolate overflow-hidden">
      <GlassStyles />

      {/* Background glass lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(520px 320px at 10% 6%,rgba(251,124,60,.30),transparent 70%),radial-gradient(480px 380px at 95% 38%,rgba(253,186,116,.40),transparent 70%),radial-gradient(420px 300px at 28% 96%,rgba(249,106,31,.18),transparent 70%)',
        }}
      />

      <div className="mx-auto max-w-5xl px-4 py-12 md:py-16">
        <h1 className="text-4xl font-black text-ink md:text-5xl">
          Contact Us
        </h1>

        <p className="mt-2 text-neutral-600">
          We would love to hear from you.
        </p>

        <div className="mt-8 grid gap-5 md:mt-10 md:grid-cols-5 md:gap-6">
          {/* Contact form */}
          <GlassPane className="min-w-0 md:col-span-3">
            <form onSubmit={submit} className="p-5 sm:p-7">
              <h2 className="text-lg font-black text-ink">
                Send us a Message
              </h2>

              {sent ? (
                <div
                  className="mt-6 rounded-2xl bg-mint-500/10 p-5 text-sm font-semibold text-mint-600"
                  role="status"
                >
                  <p className="flex items-start gap-3">
                    <Check size={18} className="mt-0.5 shrink-0" />
                    Thank you! We will get back to you soon.
                  </p>

                  {fileLost && (
                    <p className="mt-2 pl-[30px] text-xs font-medium text-neutral-600">
                      Your message arrived, but the file could not be attached.
                      Send it on WhatsApp if needed.
                    </p>
                  )}
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  {/* Bangladesh phone number */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-phone"
                      className="text-sm font-semibold text-ink"
                    >
                      Phone Number
                    </label>

                    <input
                      id="contact-phone"
                      required
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      dir="ltr"
                      placeholder="01712345678"
                      pattern="01[3-9][0-9]{8}"
                      minLength={11}
                      maxLength={11}
                      title="Enter a valid 11-digit Bangladesh mobile number."
                      value={form.phone}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          phone: e.target.value.replace(/\D/g, '').slice(0, 11),
                        })
                      }
                      className="input bg-white/75"
                    />

                    <p className="text-xs text-neutral-500">
                      Enter your 11-digit Bangladesh mobile number, e.g. 01712345678.
                    </p>
                  </div>

                  {/* Message with word counter */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="contact-message"
                        className="text-sm font-semibold text-ink"
                      >
                        Your Message
                      </label>

                      <span
                        className={`text-xs font-semibold ${
                          wordCount >= MAX_WORDS
                            ? 'text-red-600'
                            : 'text-neutral-500'
                        }`}
                      >
                        {wordCount}/{MAX_WORDS} words
                      </span>
                    </div>

                    <textarea
                      id="contact-message"
                      required
                      rows={5}
                      placeholder="Tell us how we can help..."
                      aria-label="Your message"
                      value={form.message}
                      onChange={(e) => {
                        const value = e.target.value;

                        if (countWords(value) <= MAX_WORDS) {
                          setForm({ ...form, message: value });
                        }
                      }}
                      className="input resize-none bg-white/75"
                    />

                    <p className="text-xs text-neutral-500">
                      Maximum 150 words. Please describe your issue clearly.
                    </p>
                  </div>

                  {/* Optional attachment */}
                  <div className="space-y-2">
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
                          onClick={() => {
                            setFile(null);
                            setFileErr('');
                          }}
                          aria-label="Remove file"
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

                        {picking ? 'Preparing file...' : 'Add a photo or file (optional)'}
                      </label>
                    )}

                    <p className="text-xs leading-relaxed text-neutral-500">
                      Accepted files: Photos, MP4 videos and PDF.
                      <br />
                      Maximum file size: 10 MB. One file per message.
                    </p>

                    {fileErr && (
                      <p className="text-xs font-semibold text-red-600" role="alert">
                        {fileErr}
                      </p>
                    )}
                  </div>

                  {/* Submission error */}
                  {sendErr && (
                    <p
                      className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600"
                      role="alert"
                    >
                      Could not send the message
                      {errMsg ? `: ${errMsg}` : ''}. Please try again.
                    </p>
                  )}

                  {/* Liquid glass send button */}
                  <button
                    type="submit"
                    disabled={sending || picking}
                    className="group animate-glow flex w-full items-center justify-between gap-3 rounded-full px-5 py-3 text-base font-bold text-[#252936] transition-all duration-300 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60"
                    style={{
                      background: `
                        radial-gradient(120% 100% at 15% 0%, #ffffff 0%, transparent 55%),
                        radial-gradient(100% 100% at 90% 100%, rgba(190,215,255,.65), transparent 60%),
                        linear-gradient(135deg, #ffffff, #e9edf5 48%, #ffffff)
                      `,
                      boxShadow: `
                        inset 0 2px 3px rgba(255,255,255,1),
                        inset 0 -7px 14px rgba(150,165,195,.18),
                        inset 0 0 0 1px rgba(255,255,255,.95),
                        0 6px 20px rgba(100,120,150,.18)
                      `,
                    }}
                  >
                    <span className="flex-1 text-center">
                      {sending ? 'Sending...' : 'Send Message'}
                    </span>

                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#111111] text-white shadow-lg transition-transform duration-300 group-hover:translate-x-1 group-active:translate-x-1">
                      {sending ? (
                        <Loader2 size={19} className="animate-spin" />
                      ) : (
                        <Send size={19} />
                      )}
                    </span>
                  </button>
                </div>
              )}
            </form>
          </GlassPane>

          {/* Contact information */}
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
            ))}
          </div>

          {/* Google map */}
          <div className="animate-glow overflow-hidden rounded-[22px] border-2 border-flame-500 bg-white md:col-span-5">
            <iframe
              title="Press Club Khulna map"
              src="https://www.google.com/maps?q=Khulna+Press+Club&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block h-64 w-full border-0 sm:h-80"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default ContactPage;
