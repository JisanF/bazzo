import { createClient } from '@supabase/supabase-js';

const supabaseUrl = String(import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const supabaseAnonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

export const supabaseConfigError =
  supabaseUrl && supabaseAnonKey
    ? ''
    : 'Vercel is missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY.';

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key'
);

export const FUNCTIONS_URL = supabaseUrl ? `${supabaseUrl}/functions/v1` : '';
