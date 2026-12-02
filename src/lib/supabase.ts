import { createClient } from '@supabase/supabase-js';

const supabaseUrl = String(import.meta.env.VITE_SUPABASE_URL ?? '').trim().replace(/\/+$/, '');
const supabaseAnonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

function isValidSupabaseUrl(value: string): boolean {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

const configured = isValidSupabaseUrl(supabaseUrl) && supabaseAnonKey.length > 0;

export const supabaseConfigError = configured
  ? ''
  : 'Netlify is missing valid VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY values.';

export const supabase = createClient(
  configured ? supabaseUrl : 'https://placeholder.supabase.co',
  configured ? supabaseAnonKey : 'placeholder-anon-key'
);

export const FUNCTIONS_URL = configured ? `${supabaseUrl}/functions/v1` : '';
