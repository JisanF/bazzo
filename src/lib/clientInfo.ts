// Works out "what device and where" for the visitor, so order and contact messages in Telegram can show it.
// Device comes from the browser; the place comes from Cloudflare (/api/whoami), which is approximate (by IP).

export interface ClientInfo {
  device: string;
  location: string;
  ip: string;
}

interface UaData {
  brands?: Array<{ brand: string; version: string }>;
  mobile?: boolean;
  platform?: string;
  getHighEntropyValues?: (hints: string[]) => Promise<{ model?: string; platformVersion?: string }>;
}

function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return Promise.race([promise, new Promise<T>((resolve) => setTimeout(() => resolve(fallback), ms))]);
}

async function detectDevice(): Promise<string> {
  const ua = navigator.userAgent;
  const uaData = (navigator as unknown as { userAgentData?: UaData }).userAgentData;
  let model = '';
  let platformVersion = '';
  if (uaData?.getHighEntropyValues) {
    const none: { model?: string; platformVersion?: string } = {};
    const high = await withTimeout(
      uaData.getHighEntropyValues(['model', 'platformVersion']).catch(() => none),
      600,
      none,
    );
    model = high.model ?? '';
    platformVersion = high.platformVersion ?? '';
  }

  let os = 'Unknown OS';
  if (/Android/i.test(ua)) {
    const v = (platformVersion || /Android\s([\d.]+)/i.exec(ua)?.[1] || '').split('.')[0];
    os = `Android${v ? ` ${v}` : ''}`;
    if (!model) model = /;\s([^;)]+?)\sBuild\//.exec(ua)?.[1] ?? '';
  } else if (/iPhone|iPad|iPod/i.test(ua)) {
    const v = /OS\s([\d_]+)/i.exec(ua)?.[1]?.replace(/_/g, '.') ?? '';
    os = `${/iPad/i.test(ua) ? 'iPadOS' : 'iOS'}${v ? ` ${v}` : ''}`;
    model = /iPad/i.test(ua) ? 'iPad' : 'iPhone';
  } else if (/Windows/i.test(ua)) {
    const major = parseInt(platformVersion.split('.')[0] || '0', 10);
    os = major >= 13 ? 'Windows 11' : 'Windows 10';
  } else if (/Mac OS X/i.test(ua)) os = 'macOS';
  else if (/Linux/i.test(ua)) os = 'Linux';

  const isBrave = !!(navigator as unknown as { brave?: unknown }).brave;
  let browser = 'Browser';
  if (isBrave) browser = 'Brave';
  else if (/Edg\//.test(ua)) browser = 'Edge';
  else if (/OPR\/|Opera/.test(ua)) browser = 'Opera';
  else if (/SamsungBrowser/.test(ua)) browser = 'Samsung Browser';
  else if (/Firefox\//.test(ua)) browser = 'Firefox';
  else if (/Chrome\//.test(ua)) browser = 'Chrome';
  else if (/Safari\//.test(ua)) browser = 'Safari';
  const bv = /(?:Chrome|Firefox|Version)\/(\d+)/.exec(ua)?.[1];

  const kind = uaData?.mobile || /Mobi|Android|iPhone/i.test(ua) ? 'Mobile' : 'Computer';
  return [model || kind, os, `${browser}${bv ? ` ${bv}` : ''}`].join(' · ');
}

async function detectLocation(): Promise<{ location: string; ip: string }> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch('/api/whoami', { signal: controller.signal, cache: 'no-store' });
    clearTimeout(timer);
    if (!res.ok) return { location: '', ip: '' };
    const data: { ip?: string; city?: string; region?: string; country?: string } = await res.json();
    let country = data.country ?? '';
    try {
      if (country) country = new Intl.DisplayNames(['en'], { type: 'region' }).of(country) ?? country;
    } catch { /* keep the short code */ }
    const place = [data.city, country].filter(Boolean).join(', ');
    return { location: place, ip: data.ip ?? '' };
  } catch {
    return { location: '', ip: '' };
  }
}

let cached: Promise<ClientInfo> | null = null;

/** Starts the lookup once and remembers it. Never throws and never takes longer than a few seconds. */
export function loadClientInfo(): Promise<ClientInfo> {
  if (!cached) {
    cached = Promise.all([detectDevice().catch(() => ''), detectLocation()]).then(([device, place]) => ({
      device,
      location: place.location,
      ip: place.ip,
    }));
  }
  return cached;
}

/** Use at the moment of sending: waits at most 400 ms so ordering is never slowed down. */
export async function getClientInfo(): Promise<ClientInfo> {
  return withTimeout(loadClientInfo(), 400, { device: '', location: '', ip: '' });
}
