import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Download, MessageCircle, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';

// Pages that show the button: home, shop and the footer "Quick Links" pages. Edit to add/remove.
const SHOW_ON = ['/', '/shop', '/about', '/refund-policy', '/terms', '/faq', '/privacy'];
// Upload your app to the public folder with this name; the download button appears by itself once it exists.
const APK_PATH = '/bazzo.apk';

// intro  = WhatsApp pops up in the screen centre, then flies to its corner
// out    = WhatsApp + call + app download sit in the corner
// hidden = tucked into the screen edge as a thin faint handle (tap it to bring the buttons out)
type Mode = 'intro' | 'out' | 'hidden';

const CSS = `
.wa-intro{animation:waIntro 2.6s cubic-bezier(.4,0,.2,1) .6s both}
@keyframes waIntro{
  0%{transform:translate(calc(-50vw + 44px),calc(-50dvh + 124px)) scale(0);opacity:0}
  14%{transform:translate(calc(-50vw + 44px),calc(-50dvh + 124px)) scale(1.7);opacity:1}
  22%{transform:translate(calc(-50vw + 44px),calc(-50dvh + 124px)) scale(1.5)}
  50%{transform:translate(calc(-50vw + 44px),calc(-50dvh + 124px)) scale(1.65)}
  100%{transform:translate(0,0) scale(1);opacity:1}
}
.wa-ring{animation:waRing 1.8s ease-out infinite}
@keyframes waRing{0%{transform:scale(1);opacity:.5}100%{transform:scale(1.8);opacity:0}}
.wa-pop{animation:waPop .45s cubic-bezier(.2,.9,.3,1.25) both}
@keyframes waPop{from{transform:translateY(24px) scale(.3);opacity:0}to{transform:none;opacity:1}}
.wa-dot{animation:waDot 1.2s ease-in-out infinite}
@keyframes waDot{0%,100%{opacity:.25;transform:scale(.8)}50%{opacity:.9;transform:scale(1.25)}}
@media (prefers-reduced-motion:reduce){.wa-intro,.wa-ring,.wa-pop,.wa-dot{animation:none}}
`;

export function FloatingWhatsApp() {
  const { settings } = useStore();
  const { pathname } = useLocation();
  const [mode, setMode] = useState<Mode>('intro');
  const [hasApk, setHasApk] = useState(false);
  const quiet = useRef(0); // ignore scroll briefly after a tap so momentum scrolling doesn't undo it
  const phone = settings.whatsapp_number.replace(/\D/g, '');
  const visible = SHOW_ON.includes(pathname);

  // show the download button only when the app file really exists
  useEffect(() => {
    let alive = true;
    fetch(APK_PATH, { method: 'HEAD' })
      .then((r) => alive && setHasApk(r.ok && !(r.headers.get('content-type') || '').includes('text/html')))
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  // every page change starts with the intro again
  useEffect(() => setMode('intro'), [pathname]);

  // scrolling tucks everything into the edge; it only comes out again when touched
  useEffect(() => {
    if (!visible || mode !== 'out') return;
    let last = window.scrollY;
    const onScroll = () => {
      if (Date.now() < quiet.current) { last = window.scrollY; return; }
      if (Math.abs(window.scrollY - last) > 12) setMode('hidden');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [visible, mode]);

  if (!visible || !phone) return null;

  const bringOut = () => {
    quiet.current = Date.now() + 700;
    setMode('out');
  };
  const tel = phone.startsWith('0') ? phone : `+${phone}`;
  const small = 'absolute right-4 flex h-12 w-12 items-center justify-center rounded-full text-white shadow-lg shadow-black/20 pointer-events-auto wa-pop';

  return (
    <div className="pointer-events-none fixed bottom-24 right-0 z-40 h-14 w-[4.5rem]">
      <style>{CSS}</style>

      {/* download + call, popping out above WhatsApp */}
      {mode === 'out' && (
        <>
          <a
            href={`tel:${tel}`}
            aria-label="Call Bazzo"
            style={{ bottom: '4.4rem', animationDelay: '.05s' }}
            className={`${small} bg-sky-500`}
          >
            <Phone size={22} fill="currentColor" />
          </a>
          {hasApk && (
            <a
              href={APK_PATH}
              download
              aria-label="Download the Bazzo app"
              style={{ bottom: '7.9rem', animationDelay: '.15s' }}
              className={`${small} bg-gradient-to-br from-[#FB7C3C] to-[#C93F08]`}
            >
              <Download size={22} strokeWidth={2.6} />
            </a>
          )}
        </>
      )}

      {/* WhatsApp */}
      <a
        key={pathname}
        href={`https://wa.me/${phone}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with Bazzo on WhatsApp"
        onAnimationEnd={(e) => { if (e.animationName === 'waIntro') setMode('out'); }}
        className={`absolute right-4 top-0 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-green-900/30 transition-all duration-500 ease-out ${
          mode === 'intro' ? 'wa-intro pointer-events-none' : mode === 'out' ? 'pointer-events-auto' : 'pointer-events-none translate-x-24 opacity-0'
        }`}
      >
        {mode === 'out' && <span className="wa-ring absolute inset-0 -z-10 rounded-full bg-[#25D366]/50" />}
        <MessageCircle size={27} fill="currentColor" />
      </a>

      {/* thin faint handle in the edge with three pulsing dots */}
      <button
        type="button"
        onClick={bringOut}
        aria-label="Show contact buttons"
        className={`absolute right-0 top-0 flex h-14 w-7 items-center justify-end transition-transform duration-500 ease-out ${
          mode === 'hidden' ? 'pointer-events-auto translate-x-0' : 'pointer-events-none translate-x-full'
        }`}
      >
        <span className="flex h-11 w-3 flex-col items-center justify-center gap-1 rounded-l-full bg-neutral-900/10 backdrop-blur-sm">
          {[0, 1, 2].map((i) => (
            <span key={i} className="wa-dot h-[3px] w-[3px] rounded-full bg-neutral-700" style={{ animationDelay: `${i * 0.2}s` }} />
          ))}
        </span>
      </button>
    </div>
  );
}
