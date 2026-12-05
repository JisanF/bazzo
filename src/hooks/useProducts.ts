import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Product } from '../lib/types';
import { FALLBACK_PRODUCTS } from '../lib/catalog';

let cache: Product[] | null = null;

export function useProducts() {
  const [products, setProducts] = useState<Product[]>(cache ?? []);
  const [loading, setLoading] = useState(!cache);
  const [error, setError] = useState('');

  useEffect(() => {
    supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error: err }) => {
        if (!err && data?.length) cache = data;
        if (cache) {
          setProducts(cache);
        } else {
          setError(err?.message || 'Product catalog is temporarily unavailable');
          setProducts(FALLBACK_PRODUCTS);
        }
        setLoading(false);
      });
  }, []);

  return { products, loading, error };
}
