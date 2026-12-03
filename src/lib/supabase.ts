import { createClient } from '@supabase/supabase-js';

const publicSupabaseUrl = 'https://jsuxmapdyrkiezvfspql.supabase.co';
const publicSupabaseAnonKey = 'sb_publishable_wzCCLotVTZUV9cGkRi2VKQ_8KbDPYlh';
const supabaseUrl = (String(import.meta.env.VITE_SUPABASE_URL ?? '').trim() || publicSupabaseUrl).replace(/\/+$/, '');
export const supabaseAnonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim() || publicSupabaseAnonKey;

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
  : 'The Supabase connection is unavailable.';

export const supabase = createClient(
  configured ? supabaseUrl : 'https://placeholder.supabase.co',
  configured ? supabaseAnonKey : 'placeholder-anon-key'
);

export const FUNCTIONS_URL = configured ? `${supabaseUrl}/functions/v1` : '';
