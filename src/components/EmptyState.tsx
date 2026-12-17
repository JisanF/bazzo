import { useNavigate } from 'react-router-dom';
import { GlowButton, GLOW } from './GlowButton';

interface Props {
  message: string;
  sub?: string;
  icon?: string;
}

export function EmptyState({ message, sub, icon = '🛒' }: Props) {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-flame-50 text-4xl">{icon}</div>
      <p className="text-lg font-bold text-ink">{message}</p>
      {sub && <p className="mt-1 text-sm text-neutral-500">{sub}</p>}
      <GlowButton onClick={() => navigate('/shop')} colors={GLOW.orange} className="mt-6">
        Continue Shopping 🛍️
      </GlowButton>
    </div>
  );
}
