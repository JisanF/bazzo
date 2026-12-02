import { createClient } from '@supabase/supabase-js';

const publicSupabaseUrl = 'https://oqgnmvgtbtvnsplkzeob.supabase.co';
const publicSupabaseAnonKey = 'sb_publishable_NveRGUyY3zC0xZT8RGaaTA_PTSx80ny';
const supabaseUrl = (String(import.meta.env.VITE_SUPABASE_URL ?? '').trim() || publicSupabaseUrl).replace(/\/+$/, '');
const supabaseAnonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim() || publicSupabaseAnonKey;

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
