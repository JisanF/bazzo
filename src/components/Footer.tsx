import { useState } from 'react';
import { Link } from 'react-router-dom';
import { TextLogo } from './Header';
import { useStore } from '../context/StoreContext';
import { FacebookIcon, TikTokIcon, XIcon, InstagramIcon } from './BrandIcons';
import DeliveryRoad from './DeliveryRoad';
import FooterCrowd from './FooterCrowd';
import { Reveal } from './Reveal';
import { FUNCTIONS_URL, supabaseAnonKey } from '../lib/supabase';
import { ArrowRight, Loader2, Mail } from 'lucide-react';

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

  // lets the mail card light follow the pointer
  const spotlight = (event: React.MouseEvent<HTMLDivElement>) => {
    const r = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--mx', `${event.clientX - r.left}px`);
    event.currentTarget.style.setProperty('--my', `${event.clientY - r.top}px`);
  };

  const quickLinks = [
    { to: '/about', key: 'about' as const },
    { to: '/refund-policy', key: 'refundPolicy' as const },
    { to: '/terms', key: 'terms' as const },
    { to: '/faq', key: 'faq' as const },
    { to: '/privacy', key: 'privacy' as const },
  ];

  return (
    <footer className="mt-16 bg-orange-50/50 text-ink">
  <Reveal variant="fade"><FooterCrowd /></Reveal>
  <div className="mx-auto grid max-w-8xl grid-cols-1 gap-10 px-4 py-14 md:grid-cols-2">
  <Reveal variant="pop">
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
            {lang === 'bn' ? 'বাংলাদেশের বিশ্বস্ত অনলাইন শপ— সারা দেশে ডেলিভারি।' : 'Bangladesh\u2019s trusted online store— delivery nationwide.'}
          </p>
          <div className="mt-6">
            <h4 className="animate-text-glow mb-3 text-sm font-bold uppercase tracking-wider text-flame-700">{lang === 'bn' ? 'যোগাযোগ করুন' : 'Get in touch'}</h4>
            <Reveal variant="right" className="flex gap-3">
            <a href={settings.facebook_link} target="_blank" rel="noreferrer" className="rounded-full bg-white p-2.5 text-[#1877F2] shadow-sm transition hover:scale-110 hover:shadow-md" aria-label="Facebook"><FacebookIcon size={18} /></a>
            <a href="https://www.x.com/" target="_blank" rel="noreferrer" className="rounded-full bg-white p-2.5 text-black shadow-sm transition hover:scale-110 hover:shadow-md" aria-label="X.com"><XIcon size={18} /></a>
            <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" className="rounded-full bg-white p-2.5 shadow-sm transition hover:scale-110 hover:shadow-md" aria-label="Instagram"><svg width="0" height="0" className="absolute"><defs><linearGradient id="igGrad" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#feda75"/><stop offset="0.25" stopColor="#fa7e1e"/><stop offset="0.5" stopColor="#d62976"/><stop offset="0.75" stopColor="#962fbf"/><stop offset="1" stopColor="#4f5bd5"/></linearGradient></defs></svg><InstagramIcon size={18} className="ig-grad" /></a>
            <a href="https://www.tiktok.com/@bazzobd" target="_blank" rel="noreferrer" className="rounded-full bg-white p-2.5 text-black shadow-sm transition hover:scale-110 hover:shadow-md" aria-label="TikTok"><TikTokIcon size={18} /></a>
          </Reveal>
          </div>
          <Link
            to="/contact"
            className="group mt-5 flex items-center gap-3 rounded-2xl border-2 border-orange-200 bg-white animate-card-glow transition duration-300 hover:border-flame-400"
          >
            <span className="flex min-w-0 w-full items-center gap-3 rounded-[15px] bg-white p-3.5 transition group-hover:bg-orange-50">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-flame text-lg shadow-md shadow-orange-200 group-hover:scale-110 transition-transform">
                <span className="soft-float" role="img" aria-label="phone">💬</span>
              </span>
              <span className="min-w-0">
                <span className="animate-text-glow block truncate text-sm font-black text-flame-600">{lang === 'bn' ? 'যোগাযোগ দরকার?' : 'Contact us?'}</span>
                <span className="block text-xs font-semibold text-neutral-500">{lang === 'bn' ? <>কল, WhatsApp, ইমেইল বা <br /> মেসেজ — ২৪ ঘন্টা</> : <>Call, WhatsApp, email or <br /> message — 24H</>}</span>
              </span>
            </span>
          </Link>
        </div>
        </Reveal>
        <Reveal variant="left" delay={120}>
        <div className="min-w-0">
          <h4 className="animate-text-glow mb-4 text-sm font-bold uppercase tracking-wider text-flame-700">{lang === 'bn' ? 'দ্রুত লিংক' : 'Quick Links'}</h4>
          <ul className="space-y-2.5">
            {quickLinks.map((link) => (
              <li key={link.to}><Link to={link.to} className="text-sm text-neutral-600 transition hover:text-flame-600">{tr(link.key)}</Link></li>
            ))}
          </ul>
          <div className="mt-8">
            <Reveal variant="right">
            <div className="mailcard" onMouseMove={spotlight}>
              <div className="mailcard-inner">
                <div className="mb-3 flex items-center gap-2.5">
                  <span className="soft-float flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-flame text-white shadow-md shadow-orange-200"><Mail size={17} /></span>
                  <h4 className="animate-text-glow text-sm font-bold uppercase tracking-wider text-flame-700">{lang === 'bn' ? 'নতুন অফার পেতে সাবস্ক্রাইব করুন' : 'Get new offers by email'}</h4>
                </div>
                <form onSubmit={subscribe} className="flex h-12 min-w-0 w-full overflow-hidden rounded-xl border border-orange-200 bg-white p-1 shadow-inner transition focus-within:border-flame-500">
                  <span className="mail-ring" aria-hidden="true" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(event) => { setEmail(event.target.value); setSubscribeState('idle'); }}
                    placeholder={lang === 'bn' ? 'আপনার ইমেইল' : 'Your email address'}
                    className="bare-field min-w-0 flex-1 overflow-hidden bg-transparent px-3 py-2 text-sm text-ink outline-none placeholder:text-neutral-400"
                    aria-label={lang === 'bn' ? 'ইমেইল ঠিকানা' : 'Email address'}
                  />
                  <button type="submit" disabled={subscribeState === 'loading'} className="flex shrink-0 items-center justify-center rounded-lg bg-gradient-flame px-3 py-2 text-white transition hover:opacity-90 disabled:opacity-60" aria-label="Subscribe">
                    {subscribeState === 'loading' ? <Loader2 size={17} className="animate-spin" /> : <ArrowRight size={17} />}
                  </button>
                </form>
                <p className="mt-2 text-center text-[11px] font-medium text-neutral-500">
                  {lang === 'bn' ? 'কোনো স্প্যাম নয় — শুধু আপনার কাজে লাগবে সুবিধা।' : 'No spam — only benefits that help you.'}
                </p>
                <p className={`mt-1 text-center text-xs font-semibold ${subscribeState === 'error' ? 'text-red-600' : 'text-mint-600'}`}>
                  {subscribeState === 'success'
                    ? (lang === 'bn' ? 'সাবস্ক্রাইব সফল! আপনার ইমেইলে একটি স্বাগতম বার্তা পাঠানো হয়েছে।' : 'Subscribed! A welcome message is on its way to your inbox.')
                    : subscribeState === 'error'
                      ? (lang === 'bn' ? 'আবার চেষ্টা করুন।' : 'Please try again.')
                      : ''}
                </p>
              </div>
            </div>
            </Reveal>
          </div>
        </div>
        </Reveal>
      </div>

      <div className="bg-gradient-to-b from-orange-50/70 via-orange-50/40 to-transparent">
        <Reveal variant="pop">
                 <div className="mx-auto max-w-md px-4 pb-2 pt-4 text-center">
        <style>{`@keyframes payGlow{0%,100%{text-shadow:0 0 4px #86efac}50%{text-shadow:0 0 12px #22c55e,0 0 22px #22c55e}}`}</style>
        <h4 className="mb-2 text-xs font-black uppercase tracking-wider text-green-600" style={{ animation: 'payGlow 1.8s ease-in-out infinite' }}>
          {lang === 'bn' ? 'আমরা গ্রহণ করি' : 'We Accept'}
        </h4>
        <div className="grid grid-cols-4 gap-1.5 text-[10px] font-bold">
          <div className="flex h-11 flex-col items-center justify-center rounded-lg border border-green-200 bg-white text-[#e2136e]">
           <img src="https://raw.githubusercontent.com/JisanF/client/main/bkash.jpeg" alt="" className="h-5 w-5 rounded object-contain" />
            BKash
          </div>
          <div className="flex h-11 flex-col items-center justify-center rounded-lg border border-green-200 bg-white text-[#ec1c24]">
            <img src="https://www.google.com/s2/favicons?domain=nagad.com.bd&sz=64" alt="" className="h-5 w-5 object-contain" />
            Nagad
          </div>
          <div className="flex h-11 flex-col items-center justify-center rounded-lg border border-green-200 bg-white">
            <span className="text-sm leading-none">🏦</span>Bank
          </div>
          <div className="flex h-11 flex-col items-center justify-center rounded-lg border border-green-200 bg-white">
            <span className="text-sm leading-none">💵</span>Cash
          </div>
        </div>
      </div>
      </Reveal>
          <DeliveryRoad>
          <p>© {new Date().getFullYear()} Bazzo Bangladesh — {lang === 'bn' ? 'সর্বস্বত্ব সংরক্ষিত।' : 'All rights reserved.'}</p>
          <p>{lang === 'bn' ? 'আখিরাতের ভয়, সততাই আমাদের পথ' : 'Mindful of Akhirah, always honest.'}</p>
        </DeliveryRoad>
      </div>
    </footer>
  );
}