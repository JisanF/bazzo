import { useState } from 'react';
import { Link } from 'react-router-dom';
import { TextLogo } from './Header';
import { useStore } from '../context/StoreContext';
import { FUNCTIONS_URL, supabaseAnonKey } from '../lib/supabase';
import { Facebook, MessageCircle, Phone, Mail, MapPin, Music2, ArrowRight, Loader2 } from 'lucide-react';

export function Footer() {
  const { tr, settings, lang } = useStore();
  const [email, setEmail] = useState('');
  const [subscribeState, setSubscribeState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const subscribe = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubscribeState('loading');
    try {
      const res = await fetch(`${FUNCTIONS_URL}/subscribe-welcome`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: supabaseAnonKey },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (!res.ok) throw new Error('subscribe failed');
      setEmail('');
      setSubscribeState('success');
    } catch {
      setSubscribeState('error');
    }
  };

  return (
    <footer className="mt-16 border-t border-orange-100 bg-orange-50/50 text-ink">
      <div className="mx-auto grid max-w-8xl gap-10 px-4 py-14 md:grid-cols-3">
        <div className="min-w-0">
          <div className="mb-4">
            <Link to="/" aria-label="Bazzo home">
              <TextLogo />
            </Link>
          </div>
          <p className="text-sm leading-relaxed text-neutral-600">
            {lang === 'bn' ? settings.tagline_bn : settings.tagline_en}
          </p>
          <p className="mt-3 text-sm text-neutral-600">
            {lang === 'bn' ? 'বাংলাদেশের বিশ্বস্ত অনলাইন শপ। ক্যাশ অন ডেলিভারিতে সারা দেশে ডেলিভারি।' : 'Bangladesh\u2019s trusted online store. Cash on delivery nationwide.'}
          </p>
          <div className="mt-5 flex gap-3">
            <a href={settings.facebook_link} target="_blank" rel="noreferrer" className="rounded-full bg-white p-2.5 text-flame-600 shadow-sm transition hover:bg-flame-600 hover:text-white" aria-label="Facebook"><Facebook size={18} /></a>
            <a href={`https://wa.me/${settings.whatsapp_number}`} target="_blank" rel="noreferrer" className="rounded-full bg-white p-2.5 text-flame-600 shadow-sm transition hover:bg-flame-600 hover:text-white" aria-label="WhatsApp"><MessageCircle size={18} /></a>
            <a href="https://www.tiktok.com/@bazzobd" target="_blank" rel="noreferrer" className="rounded-full bg-white p-2.5 text-flame-600 shadow-sm transition hover:bg-flame-600 hover:text-white" aria-label="TikTok"><Music2 size={18} /></a>
          </div>
          <div className="mt-8">
            <h4 className="mb-3 text-sm font-bold uppercase tracking-wider text-flame-700">{lang === 'bn' ? 'নতুন অফার পেতে সাবস্ক্রাইব করুন' : 'Get new offers by email'}</h4>
            <div className="subscribe-glow w-full max-w-md rounded-2xl p-px">
              <form onSubmit={subscribe} className="flex h-12 min-w-0 w-full overflow-hidden rounded-[15px] bg-white p-1">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => { setEmail(event.target.value); setSubscribeState('idle'); }}
                  placeholder={lang === 'bn' ? 'আপনার ইমেইল' : 'Your email address'}
                  className="bare-field min-w-0 flex-1 overflow-hidden bg-transparent px-3 py-2 text-sm text-ink outline-none placeholder:text-neutral-400"
                  aria-label={lang === 'bn' ? 'ইমেইল ঠিকানা' : 'Email address'}
                />
                <button type="submit" disabled={subscribeState === 'loading'} className="flex shrink-0 items-center justify-center rounded-xl bg-gradient-flame px-3 py-2 text-white transition hover:opacity-90 disabled:opacity-60" aria-label="Subscribe">
                  {subscribeState === 'loading' ? <Loader2 size={17} className="animate-spin" /> : <ArrowRight size={17} />}
                </button>
              </form>
            </div>
            <p className={`mt-2 text-xs font-semibold ${subscribeState === 'error' ? 'text-red-600' : 'text-mint-600'}`}>
              {subscribeState === 'success'
                ? (lang === 'bn' ? 'সাবস্ক্রাইব সফল! আপনার ইমেইলে একটি স্বাগতম বার্তা পাঠানো হয়েছে।' : 'Subscribed! A welcome message is on its way to your inbox.')
                : subscribeState === 'error'
                  ? (lang === 'bn' ? 'আবার চেষ্টা করুন।' : 'Please try again.')
                  : ''}
            </p>
          </div>
        </div>

        <div>
          <h4 className="animate-text-glow mb-4 text-sm font-bold uppercase tracking-wider text-flame-700">{lang === 'bn' ? 'দ্রুত লিংক' : 'Quick Links'}</h4>
          <ul className="space-y-2.5">
            {[
              { to: '/shop', label: tr('shop') },
              { to: '/track', label: tr('trackOrder') },
              { to: '/about', label: tr('about') },
              { to: '/contact', label: tr('contact') },
              { to: '/faq', label: tr('faq') },
              { to: '/privacy', label: tr('privacy') },
            ].map((link) => <li key={link.to}><Link to={link.to} className="text-sm text-neutral-600 transition hover:text-flame-600">{link.label}</Link></li>)}
          </ul>
        </div>

        <div>
          <h4 className="animate-text-glow mb-4 text-sm font-bold uppercase tracking-wider text-flame-700">{lang === 'bn' ? 'যোগাযোগ' : 'Get in Touch'}</h4>
          <ul className="space-y-3 text-sm text-neutral-600">
            <li className="flex items-start gap-3"><MapPin size={16} className="mt-0.5 shrink-0 text-flame-500" />{lang === 'bn' ? 'খুলনা প্রেস ক্লাব, খুলনা, বাংলাদেশ' : 'Press Club Khulna, Khulna, Bangladesh'}</li>
            <li className="flex items-center gap-3"><Phone size={16} className="shrink-0 text-flame-500" />+8801344224546</li>
            <li className="flex items-center gap-3"><Mail size={16} className="shrink-0 text-flame-500" />bazzobd@gmail.com</li>
          </ul>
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
