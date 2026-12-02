import { MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function FloatingWhatsApp() {
  const { settings } = useStore();
  const phone = settings.whatsapp_number.replace(/\D/g, '');

  return (
    <a
      href={`https://wa.me/${phone}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with Bazzo on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-green-900/25 transition hover:scale-110 active:scale-95"
    >
      <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-[#25D366]/50" />
      <MessageCircle size={27} fill="currentColor" />
    </a>
  );
}
