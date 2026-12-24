import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

// Pages that show the button: home, shop and the footer "Quick Links" pages. Edit to add/remove.
const SHOW_ON = ['/', '/shop', '/product', '/wishlist', '/about', '/refund-policy', '/terms', '/faq', '/privacy'];
// The app file in the public folder (keep the exact name, capital B); the download button appears by itself once it exists.
const APK_PATH = '/Bazzo.apk';

// out    = WhatsApp + call + app download sit in the corner
// hidden = tucked into the screen edge as a thin faint handle (tap it to bring the buttons out)
type Mode = 'out' | 'hidden';

const CSS = `
.wa-ring{animation:waRing 1.8s ease-out infinite}
@keyframes waRing{0%{transform:scale(1);opacity:.5}100%{transform:scale(1.8);opacity:0}}
.wa-pop{animation:waPop .45s cubic-bezier(.2,.9,.3,1.25) both}
@keyframes waPop{from{transform:translateY(24px) scale(.3);opacity:0}to{transform:none;opacity:1}}
.wa-dot{animation:waDot 1.2s ease-in-out infinite}
@keyframes waDot{0%,100%{opacity:.25;transform:scale(.8)}50%{opacity:.9;transform:scale(1.25)}}
@media (prefers-reduced-motion:reduce){.wa-ring,.wa-pop,.wa-dot{animation:none}}
`;

// Crisp filled icons (24x24 vector paths, sharp at any size)
function WhatsAppIcon({ size = 24 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}
function PhoneIcon({ size = 24 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
    </svg>
  );
}
function DownloadIcon({ size = 24 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
    </svg>
  );
}

export function FloatingWhatsApp() {
  const { settings } = useStore();
  const { pathname } = useLocation();
  const [mode, setMode] = useState<Mode>('out');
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

  // every page change starts with the buttons out
  useEffect(() => setMode('out'), [pathname]);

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
  const small = 'absolute flex h-[52px] w-[52px] items-center justify-center rounded-full text-white shadow-lg shadow-black/20 pointer-events-auto wa-pop';

  return (
    <div className="pointer-events-none fixed bottom-32 right-0 z-40 h-[52px] w-32">
      <style>{CSS}</style>

      {/* download + call, popping out above WhatsApp */}
      {mode === 'out' && (
        <>
          <a
            href={`tel:${tel}`}
            aria-label="Call"
            style={{ right: '1rem', bottom: '62px', animationDelay: '.05s' }}
            className={`${small} bg-sky-500`}
          >
            <PhoneIcon size={26} />
          </a>
          {hasApk && (
            <a
              href={APK_PATH}
              download
              aria-label="Download the app"
              style={{ right: '70px', bottom: '31px', animationDelay: '.15s' }}
              className={`${small} bg-gradient-to-br from-[#FB7C3C] to-[#C93F08]`}
            >
              <DownloadIcon size={26} />
            </a>
          )}
        </>
      )}

      {/* WhatsApp */}
      <a
        href={`https://wa.me/${phone}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className={`absolute bottom-0 right-4 flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-green-900/30 transition-all duration-500 ease-out ${
          mode === 'out' ? 'pointer-events-auto' : 'pointer-events-none translate-x-24 opacity-0'
        }`}
      >
        {mode === 'out' && <span className="wa-ring absolute inset-0 -z-10 rounded-full bg-[#25D366]/50" />}
        <WhatsAppIcon size={26} />
      </a>

      {/* thin faint handle in the edge with three pulsing dots */}
      <button
        type="button"
        onClick={bringOut}
        aria-label="Show contact buttons"
        className={`absolute bottom-[17px] right-0 flex h-20 w-8 items-center justify-end transition-transform duration-500 ease-out ${
          mode === 'hidden' ? 'pointer-events-auto translate-x-0' : 'pointer-events-none translate-x-full'
        }`}
      >
        <span className="flex h-12 w-3 flex-col items-center justify-center gap-1 rounded-l-full bg-neutral-900/10 backdrop-blur-sm md:h-[4.75rem] md:w-4 md:gap-1.5 md:bg-neutral-900/15">
          {[0, 1, 2].map((i) => (
            <span key={i} className="wa-dot h-[3px] w-[3px] rounded-full bg-neutral-700 md:h-1 md:w-1" style={{ animationDelay: `${i * 0.2}s` }} />
          ))}
        </span>
      </button>
    </div>
  );
}
