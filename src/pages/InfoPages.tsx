import { useState } from 'react';
import { Reveal } from '../components/Reveal';
import { ChevronDown } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14">
      <Reveal variant="fade">
        <div className="text-center">
          <span className="rounded-full bg-flame-50 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-flame-600">
            About Bazzo
          </span>
          <h1 className="mt-5 text-4xl font-black text-ink md:text-5xl">Everything, in one place.</h1>
        </div>
      </Reveal>
      <Reveal variant="fade">
        <div className="prose prose-neutral mt-10 max-w-none space-y-5 text-[15px] leading-relaxed text-neutral-600">
          <p>
            Bazzo is a modern online shopping platform built for Bangladesh. From fashion and cosmetics to electronics,
            groceries, home essentials and kids products — everything you need, in one trusted place.
          </p>
          <p>
            One simple mission: let every person in Bangladesh buy 100% authentic products at honest prices, without leaving home.
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { n: '8+', l: 'Happy Customers' },
              { n: '64', l: 'Districts Served' },
              { n: '19+', l: 'Products Listed' },
            ].map((s) => (
              <div key={s.n} className="rounded-2xl bg-neutral-50 p-6 text-center">
                <p className="text-3xl font-black text-gradient-flame">{s.n}</p>
                <p className="mt-1 text-sm font-semibold text-neutral-500">{s.l}</p>
              </div>
            ))}
          </div>
          <p>
            With Cash on Delivery, bKash and Nagad payment options, and 24-72 hour nationwide delivery, Bazzo works
            every day to earn your trust.
          </p>
        </div>
      </Reveal>
    </div>
  );
}

const FAQS = [
  {
    q: 'How long does delivery take?',
    a: 'Inside Khulna: next day (24 hours). Outside Khulna: 24-72 hours depending on your district.',
  },
  {
    q: 'What payment methods do you accept?',
    a: 'Cash on Delivery, plus manual bKash / Nagad send money. For mobile payments, send the money and upload the payment screenshot at checkout.',
  },
  {
    q: 'Are the products authentic?',
    a: 'Yes. Every product is sourced from authorized suppliers and checked before dispatch. If you ever receive a fake item, we refund 100%.',
  },
  {
    q: 'Can I return a product?',
    a: 'Yes, within 4 days of receiving it, if the product is unused and in original packaging. Delivery charge is non-refundable.',
  },
  {
    q: 'How can I track my order?',
    a: 'Go to the Track Order page and enter the phone number you used at checkout. You will see the live status of every order.',
  },
  {
    q: 'Where do you deliver?',
    a: 'We deliver all across Bangladesh from our base in Khulna.',
  },
  {
    q: 'How long does delivery take?',
    a: 'Inside Khulna: next day (24 hours). Outside Khulna: 24-72 hours depending on your district. It can take longer during holidays, extreme weather or supplier delays.',
  },
  {
    q: 'How much is the delivery charge?',
    a: 'The charge is shown at checkout before you place the order: ৳60 inside Khulna and ৳130 outside Khulna. Delivery charges are non-refundable.',
  },
  {
    q: 'What should I do when my order arrives?',
    a: 'Someone must be available at the address to receive it, and your phone should be on because our delivery partner may call. For Cash on Delivery, keep the exact amount ready. Check the parcel at delivery, and if an item is damaged or wrong, contact us within 5 days.',
  },
  ];

export function FaqPage() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-center text-4xl font-black text-ink">Frequently Asked Questions</h1>
      <div className="mt-10 space-y-3">
        {FAQS.map((f, i) => (
          <Reveal variant="fade" key={i} delay={i * 40}>
            <div className="overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-sm">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left"
              >
                <span className="font-bold text-ink">{f.q}</span>
                <ChevronDown size={18} className={`shrink-0 text-flame-600 transition-transform ${open === i ? 'rotate-180' : ''}`} />
              </button>
              <div className={`grid transition-all duration-300 ${open === i ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                <div className="overflow-hidden">
                  <p className="px-5 pb-5 text-sm leading-relaxed text-neutral-600">{f.a}</p>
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
  const sections = [
    {
      t: 'Information We Collect',
      a: 'When you place an order, we collect your phone number and delivery address.',
    },
    {
      t: 'How We Use Your Information',
      a: 'Your information is used only to process orders, contact you about your order, and improve our store. We never sell your data to third parties.',
    },
    {
      t: 'Payment Information',
      a: 'We never see or store your bKash/Nagad PIN. For mobile payments, the payment screenshot is sent to our order notification inbox.',
    },
    {
      t: 'Cookies & Local Storage',
      a: 'We use browser local storage to keep your cart and wishlist between visits. No third-party tracking cookies are used.',
    },
    {
      t: 'Contact',
      a: 'For any privacy question, email bazzobd@gmail.com or call +8801344224546.',
    },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-4xl font-black text-ink">Privacy Policy</h1>
      <p className="mt-2 text-sm text-neutral-400">Last updated: December 2026</p>
      <div className="mt-8 space-y-8">
        {sections.map((s, i) => (
          <Reveal key={s.t} variant="fade" delay={i * 40}>
            <div>
              <h2 className="text-lg font-black text-ink">{s.t}</h2>
              <p className="mt-2 leading-relaxed text-neutral-600">{s.a}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
