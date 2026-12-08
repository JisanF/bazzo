import { Link } from 'react-router-dom';

interface Props {
  message: string;
  sub?: string;
}

export function EmptyState({ message, sub }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-flame-50 text-4xl">🛒</div>
      <p className="text-lg font-bold text-ink">{message}</p>
      {sub && <p className="mt-1 text-sm text-neutral-500">{sub}</p>}
      <Link
        to="/shop"
        className="mt-6 rounded-full bg-gradient-flame px-8 py-3 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:opacity-90"
      >
        Continue Shopping 🛍️ 
      </Link>
    </div>
  );
}
