import { useStore } from '../context/StoreContext';
import { useProducts } from '../hooks/useProducts';
import { ProductCard } from '../components/ProductCard';
import { PackageX } from 'lucide-react';

export function WishlistPage() {
  const { wishlist } = useStore();
  const { products, loading } = useProducts();
  const saved = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="mx-auto max-w-8xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-black text-ink">My Wishlist</h1>
      {loading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl bg-neutral-100" />
          ))}
        </div>
      ) : saved.length === 0 ? (
        <div className="flex flex-col items-center py-24 text-center">
          <PackageX size={56} className="text-neutral-300" />
          <p className="mt-4 text-lg font-bold text-ink">Your wishlist is empty 🥺</p>
          <p className="mt-1 text-sm text-neutral-500">❤️ Tap the heart on any product to save it here!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {saved.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
