import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Product } from '../lib/types';
import { FALLBACK_PRODUCTS } from '../lib/catalog';

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error: err }) => {
        if (err || !data?.length) {
          setError(err?.message || 'Product catalog is temporarily unavailable');
          setProducts(FALLBACK_PRODUCTS);
        } else {
          setProducts(data);
        }
        setLoading(false);
      });
  }, []);

  return { products, loading, error };
}
