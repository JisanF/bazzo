import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { DEFAULT_SETTINGS } from '../lib/constants';
import type { StoreSettings } from '../lib/types';

export function useSettings(): StoreSettings {
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    supabase
      .from('settings')
      .select('store_name,tagline_en,tagline_bn,bkash_number,nagad_number,rocket_number,delivery_inside_khulna,delivery_outside_khulna,whatsapp_number,facebook_link,logo_url')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setSettings({ ...DEFAULT_SETTINGS, ...data });
      });
  }, []);

  return settings;
}
