import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Reveal } from '../components/Reveal';
import { Mail, MapPin, Phone, MessageCircle, Facebook, Send, ChevronDown, Music2, Loader2 } from 'lucide-react';
import { FUNCTIONS_URL, supabaseAnonKey } from '../lib/supabase';

export function AboutPage() {
  const { lang } = useStore();
  return (
    <div className="mx-auto max-w-4xl px-4 py-14">
      <Reveal>
        <div className="text-center">
          <span className="rounded-full bg-flame-50 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-flame-600">
            About Bazzo
          </span>
          <h1 className="mt-5 text-4xl font-black text-ink md:text-5xl">
            {lang === 'bn' ? 'সবকিছু, এক জায়গায়।' : 'Everything, in one place.'}
          </h1>
        </div>
      </Reveal>
      <Reveal>
        <div className="prose prose-neutral mt-10 max-w-none space-y-5 text-[15px] leading-relaxed text-neutral-600">
          <p>
            {lang === 'bn'
              ? 'ব্যাজো বাংলাদেশের একটি আধুনিক অনলাইন শপিং প্ল্যাটফর্ম, যেখানে আপনি পাবেন ফ্যাশন, কসমেটিক্স, ইলেকট্রনিক্স, খাবার, গ্রোসারি, হোম প্রোডাক্ট এবং বাচ্চাদের জিনিস — সব একসাথে।'
              : 'Bazzo is a modern online shopping platform built for Bangladesh. From fashion and cosmetics to electronics, groceries, home essentials and kids products — everything you need, in one trusted place.'}
          </p>
          <p>
            {lang === 'bn'
              ? 'আমরা ২০২৪ সালে খুলনা থেকে যাত্রা শুরু করি। আমাদের লক্ষ্য একটাই — সারা বাংলাদেশের মানুষ যেন সঠিক দামে ১০০% আসল পণ্য কিনতে পারে, ঘরে বসেই।'
              : 'We started in 2024 from Khulna with one simple mission: let every person in Bangladesh buy 100% authentic products at honest prices, without leaving home.'}
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { n: '10,000+', l: lang === 'bn' ? 'সন্তুষ্ট গ্রাহক' : 'Happy Customers' },
              { n: '64', l: lang === 'bn' ? 'জেলায় ডেলিভারি' : 'Districts Served' },
              { n: '1,500+', l: lang === 'bn' ? 'প্রোডাক্ট' : 'Products Listed' },
            ].map((s) => (
              <div key={s.n} className="rounded-2xl bg-neutral-50 p-6 text-center">
                <p className="text-3xl font-black text-gradient-flame">{s.n}</p>
                <p className="mt-1 text-sm font-semibold text-neutral-500">{s.l}</p>
              </div>
            ))}
          </div>
          <p>
            {lang === 'bn'
              ? 'ক্যাশ অন ডেলিভারি, বিকাশ ও নগদে পেমেন্ট সুবিধা এবং ২৪-৭২ ঘণ্টায় সারাদেশে ডেলিভারি — ব্যাজো আপনার বিশ্বাসের যোগ্য হতে প্রতিদিন কাজ করে।'
              : 'With Cash on Delivery, bKash and Nagad payment options, and 24-72 hour nationwide delivery, Bazzo works every day to earn your trust.'}
          </p>
        </div>
      </Reveal>
    </div>
  );
}

export function ContactPage() {
  const { settings, lang } = useStore();
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', message: '' });
  const [sending, setSending] = useState(false);
  const [sendErr, setSendErr] = useState(false);

  return (
    <div className="mx-auto max-w-5xl px-4 py-14">
      <h1 className="text-4xl font-black text-ink">{lang === 'bn' ? 'যোগাযোগ করুন' : 'Contact Us'}</h1>
      <p className="mt-2 text-neutral-500">
        {lang === 'bn' ? 'আমরা আপনার কথা শুনতে চাই।' : 'We would love to hear from you.'}
      </p>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <div className="space-y-4">
          {[
            { icon: Phone, title: 'Phone', value: '+8801344224546' },
            { icon: MessageCircle, title: 'WhatsApp', value: '+' + settings.whatsapp_number, href: `https://wa.me/${settings.whatsapp_number}` },
            { icon: Mail, title: 'Email', value: 'bazzobd@gmail.com', href: 'mailto:bazzobd@gmail.com' },
            { icon: Facebook, title: 'Facebook', value: '@bazzobd', href: 'https://www.facebook.com/bazzobd' },
            { icon: Music2, title: 'TikTok', value: '@bazzobd', href: 'https://www.tiktok.com/@bazzobd' },
            { icon: MapPin, title: 'Address', value: 'Press Club Khulna, Khulna, Bangladesh', href: 'https://www.google.com/maps/search/?api=1&query=Khulna+Press+Club' },
          ].map((c) => (
            <a
              key={c.title}
              href={c.href || '#'}
              target={c.href?.startsWith('http') ? '_blank' : undefined}
              rel="noreferrer"
              className="flex items-center gap-4 rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm transition hover:border-flame-200 hover:shadow-md"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-flame-50 text-flame-600 [&_svg]:h-5 [&_svg]:w-5">
                <c.icon />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-neutral-400">{c.title}</p>
                <p className="font-semibold text-ink" dir="ltr">{c.value}</p>
              </div>
            </a>
          ))}
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setSending(true); setSendErr(false);
            try {
              const res = await fetch(`${FUNCTIONS_URL}/support-message`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', apikey: supabaseAnonKey },
                body: JSON.stringify(form),
              });
              if (!res.ok) throw new Error('send failed');
              setSent(true);
            } catch {
              setSendErr(true);
            } finally {
              setSending(false);
            }
          }}
          className="h-fit rounded-2xl border border-neutral-100 bg-white p-6 shadow-sm"
        >
          <h2 className="text-lg font-black text-ink">{lang === 'bn' ? 'মেসেজ পাঠান' : 'Send us a Message'}</h2>
          {sent ? (
            <div className="mt-6 rounded-xl bg-mint-500/10 p-5 text-sm font-semibold text-mint-600">
              {lang === 'bn' ? 'ধন্যবাদ! আমরা শীঘ্রই যোগাযোগ করব।' : 'Thank you! We will get back to you soon.'}
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              <input required placeholder={lang === 'bn' ? 'আপনার নাম' : 'Your name'} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" />
              <input required placeholder={lang === 'bn' ? 'ফোন নম্বর' : 'Phone number'} dir="ltr" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input" />
              <textarea required rows={4} placeholder={lang === 'bn' ? 'আপনার বার্তা...' : 'Your message...'} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="input resize-none" />
              {sendErr && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{lang === 'bn' ? 'মেসেজ পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।' : 'Could not send the message. Please try again.'}</p>}
              <button type="submit" disabled={sending} className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-flame py-3 font-bold text-white transition hover:opacity-90 disabled:opacity-60">
                {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} {lang === 'bn' ? 'পাঠান' : 'Send Message'}
              </button>
            </div>
          )}
        </form>
        <iframe
          title="Press Club Khulna map"
          src="https://www.google.com/maps?q=Khulna+Press+Club&output=embed"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="mt-8 h-72 w-full rounded-3xl border-0 shadow-sm sm:h-96 md:col-span-2"
        />
      </div>
    </div>
  );
}

const FAQS = [
  {
    q: 'How long does delivery take?',
    bnQ: 'ডেলিভারিতে কত সময় লাগে?',
    a: 'Inside Khulna: next day (24 hours). Outside Khulna: 48-72 hours depending on your district.',
    bnA: 'খুলনার ভিতরে: পরের দিন (২৪ ঘণ্টা)। খুলনার বাইরে: ৪৮-৭২ ঘণ্টা।',
  },
  {
    q: 'What payment methods do you accept?',
    bnQ: 'কোন কোন পেমেন্ট মেথড আছে?',
    a: 'Cash on Delivery, plus manual bKash / Nagad send money. For mobile payments, send the money and upload the payment screenshot at checkout.',
    bnA: 'ক্যাশ অন ডেলিভারি, এবং বিকাশ / নগদ সেন্ড মানি। মোবাইল ব্যাংকিংয়ে টাকা পাঠিয়ে চেকআউটে পেমেন্টের স্ক্রিনশট দিন।',
  },
  {
    q: 'Are the products authentic?',
    bnQ: 'প্রোডাক্ট কি আসল?',
    a: 'Yes. Every product is sourced from authorized suppliers and checked before dispatch. If you ever receive a fake item, we refund 100%.',
    bnA: 'হ্যাঁ। সব প্রোডাক্ট অনুমোদিত সরবরাহকারীর কাছ থেকে আসে এবং পাঠানোর আগে পরীক্ষা করা হয়। নকল পণ্য পেলে ১০০% টাকা ফেরত।',
  },
  {
    q: 'Can I return a product?',
    bnQ: 'প্রোডাক্ট ফেরত দেওয়া যাবে কি?',
    a: 'Yes, within 7 days of receiving it, if the product is unused and in original packaging. Delivery charge is non-refundable.',
    bnA: 'হ্যাঁ, পাওয়ার ৭ দিনের মধ্যে, অব্যবহৃত ও আসল প্যাকেজিংয়ে থাকলে। ডেলিভারি চার্জ ফেরতযোগ্য নয়।',
  },
  {
    q: 'Do you deliver outside Khulna?',
    bnQ: 'খুলনার বাইরে ডেলিভারি হয়?',
    a: 'Yes, we deliver to all 64 districts of Bangladesh. Delivery is completely FREE nationwide for now, so you pay nothing extra for shipping.',
    bnA: 'হ্যাঁ, বাংলাদেশের সব ৬৪ জেলায় ডেলিভারি হয়। এখন সারাদেশে ডেলিভারি সম্পূর্ণ ফ্রি — শিপিংয়ের জন্য অতিরিক্ত কিছু দিতে হবে না।',
  },
  {
    q: 'How can I track my order?',
    bnQ: 'অর্ডার কীভাবে ট্র্যাক করব?',
    a: 'Go to the Track Order page and enter the phone number you used at checkout. You will see the live status of every order.',
    bnA: 'ট্র্যাক অর্ডার পেজে গিয়ে যে নম্বরে অর্ডার করেছেন সেটি দিন। প্রতিটি অর্ডারের বর্তমান অবস্থা দেখতে পাবেন।',
  },
];

export function FaqPage() {
  const [open, setOpen] = useState<number | null>(0);
  const { lang } = useStore();

  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-center text-4xl font-black text-ink">
        {lang === 'bn' ? 'সাধারণ প্রশ্ন' : 'Frequently Asked Questions'}
      </h1>
      <div className="mt-10 space-y-3">
        {FAQS.map((f, i) => (
          <Reveal key={i} delay={i * 40}>
            <div className="overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-sm">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left"
              >
                <span className="font-bold text-ink">{lang === 'bn' ? f.bnQ : f.q}</span>
                <ChevronDown size={18} className={`shrink-0 text-flame-600 transition-transform ${open === i ? 'rotate-180' : ''}`} />
              </button>
              <div className={`grid transition-all duration-300 ${open === i ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                <div className="overflow-hidden">
                  <p className="px-5 pb-5 text-sm leading-relaxed text-neutral-600">{lang === 'bn' ? f.bnA : f.a}</p>
                </div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

export function PrivacyPage() {
  const { lang } = useStore();
  const sections = [
    {
      t: 'Information We Collect',
      bnT: 'আমরা যা তথ্য সংগ্রহ করি',
      a: 'When you place an order, we collect your phone number and delivery address. We also collect basic visit analytics (IP, city, device type) to improve our service.',
      bnA: 'অর্ডার করার সময় আমরা আপনার ফোন নম্বর ও ঠিকানা সংগ্রহ করি। সার্ভিস উন্নত করতে সাধারণ ভিজিট তথ্য (IP, শহর, ডিভাইস) সংগ্রহ করা হয়।'
    },
    {
      t: 'How We Use Your Information',
      bnT: 'তথ্য যেভাবে ব্যবহার হয়',
      a: 'Your information is used only to process orders, contact you about your order, and improve our store. We never sell your data to third parties.',
      bnA: 'আপনার তথ্য শুধু অর্ডার প্রক্রিয়াকরণ, যোগাযোগ এবং দোকান উন্নয়নে ব্যবহার হয়। আমরা কখনো তথ্য বিক্রি করি না।',
    },
    {
      t: 'Payment Information',
      bnT: 'পেমেন্ট তথ্য',
      a: 'We never see or store your bKash/Nagad PIN or password. For mobile payments, the payment screenshot is sent to our order notification inbox.',
      bnA: 'আমরা কখনো আপনার বিকাশ/নগদ PIN দেখি বা সংরক্ষণ করি না। মোবাইল পেমেন্টের স্ক্রিনশট শুধু অর্ডার নোটিফিকেশনের জন্য পাঠানো হয়।'
    },
    {
      t: 'Cookies & Local Storage',
      bnT: 'কুকিজ ও লোকাল স্টোরেজ',
      a: 'We use browser local storage to keep your cart and wishlist between visits. No third-party tracking cookies are used.',
      bnA: 'কার্ট ও উইশলিস্ট মনে রাখতে আমরা ব্রাউজার লোকাল স্টোরেজ ব্যবহার করি। কোনো থার্ড-পার্টি ট্র্যাকিং কুকি নেই।',
    },
    {
      t: 'Contact',
      bnT: 'যোগাযোগ',
      a: 'For any privacy question, email bazzobd@gmail.com or call +8801344224546.',
      bnA: 'গোপনীয়তা নিয়ে প্রশ্ন থাকলে bazzobd@gmail.com এ ইমেইল করুন বা +৮৮০১৩৪৪২২৪৫৪৬ এ কল করুন।'
    },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-4xl font-black text-ink">{lang === 'bn' ? 'গোপনীয়তা নীতি' : 'Privacy Policy'}</h1>
      <p className="mt-2 text-sm text-neutral-400">Last updated: December 2026</p>
      <div className="mt-8 space-y-8">
        {sections.map((s) => (
          <div key={s.t}>
            <h2 className="text-lg font-black text-ink">{lang === 'bn' ? s.bnT : s.t}</h2>
            <p className="mt-2 leading-relaxed text-neutral-600">{lang === 'bn' ? s.bnA : s.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
