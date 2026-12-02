import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { CATEGORIES } from '../lib/types';
import { TextLogo } from './Header';
import { Facebook, MessageCircle, Phone, Mail, MapPin, Music2 } from 'lucide-react';

export function Footer() {
  const { tr, cat, settings, lang } = useStore();

  return (
    <footer className="mt-16 border-t border-orange-100 bg-orange-50/50 text-ink">
      <div className="mx-auto grid max-w-8xl gap-10 px-4 py-14 md:grid-cols-4">
        <div>
          <div className="mb-4">
            <TextLogo />
          </div>
          <p className="text-sm leading-relaxed text-neutral-600">
            {lang === 'bn' ? settings.tagline_bn : settings.tagline_en}
          </p>
          <p className="mt-3 text-sm text-neutral-600">
            {lang === 'bn'
              ? 'বাংলাদেশের বিশ্বস্ত অনলাইন শপ। ক্যাশ অন ডেলিভারিতে সারা দেশে ডেলিভারি।'
              : 'Bangladesh\u2019s trusted online store. Cash on delivery nationwide.'}
          </p>
          <div className="mt-5 flex gap-3">
            <a
              href={settings.facebook_link}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-white p-2.5 text-flame-600 shadow-sm transition hover:bg-flame-600 hover:text-white"
              aria-label="Facebook"
            >
              <Facebook size={18} />
            </a>
            <a
              href={`https://wa.me/${settings.whatsapp_number}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-white p-2.5 text-flame-600 shadow-sm transition hover:bg-flame-600 hover:text-white"
              aria-label="WhatsApp"
            >
              <MessageCircle size={18} />
            </a>
            <a
              href="https://www.tiktok.com/@bazzobd"
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-white p-2.5 text-flame-600 shadow-sm transition hover:bg-flame-600 hover:text-white"
              aria-label="TikTok"
            >
              <Music2 size={18} />
            </a>
          </div>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-flame-700">
            {lang === 'bn' ? 'ক্যাটাগরি' : 'Categories'}
          </h4>
          <ul className="space-y-2.5">
            {CATEGORIES.map((c) => (
              <li key={c}>
                <Link to={`/shop?category=${encodeURIComponent(c)}`} className="text-sm text-neutral-600 transition hover:text-flame-600">
                  {cat(c)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-flame-700">
            {lang === 'bn' ? 'দ্রুত লিংক' : 'Quick Links'}
          </h4>
          <ul className="space-y-2.5">
            {[
              { to: '/shop', label: tr('shop') },
              { to: '/track', label: tr('trackOrder') },
              { to: '/about', label: tr('about') },
              { to: '/contact', label: tr('contact') },
              { to: '/faq', label: tr('faq') },
              { to: '/privacy', label: tr('privacy') },
            ].map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-sm text-neutral-600 transition hover:text-flame-600">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-flame-700">
            {lang === 'bn' ? 'যোগাযোগ' : 'Get in Touch'}
          </h4>
          <ul className="space-y-3 text-sm text-neutral-600">
            <li className="flex items-start gap-3">
              <MapPin size={16} className="mt-0.5 shrink-0 text-flame-500" />
              {lang === 'bn' ? 'খুলনা প্রেস ক্লাব, খুলনা, বাংলাদেশ' : 'Press Club Khulna, Khulna, Bangladesh'}
            </li>
            <li className="flex items-center gap-3">
              <Phone size={16} className="shrink-0 text-flame-500" />
              +8801344224546
            </li>
            <li className="flex items-center gap-3">
              <Mail size={16} className="shrink-0 text-flame-500" />
              bazzobd@gmail.com
            </li>
          </ul>
          <div className="mt-5 flex flex-wrap gap-2">
            {['bKash', 'Nagad', 'COD'].map((p) => (
              <span key={p} className="rounded-md bg-white px-3 py-1.5 text-xs font-bold text-flame-700 shadow-sm">
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-orange-100">
        <div className="mx-auto flex max-w-8xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-neutral-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Bazzo. {lang === 'bn' ? 'সর্বস্বত্ব সংরক্ষিত।' : 'All rights reserved.'}</p>
          <p>{lang === 'bn' ? 'ভালোবাসা দিয়ে তৈরি খুলনায়' : 'Made with care in Khulna'}</p>
        </div>
      </div>
    </footer>
  );
}
