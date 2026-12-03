// Media link helpers shared by the admin product editor and the storefront renderer.

export type MediaKind = 'image' | 'video' | 'youtube' | 'vimeo';

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function detectKind(url: string): MediaKind | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, '');
    if (/\.(png|jpe?g|gif|webp|avif|svg|bmp)$/i.test(u.pathname)) return 'image';
    if (/\.(mp4|webm|mov|m4v|ogg|ogv)$/i.test(u.pathname)) return 'video';
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') return 'youtube';
    if (host === 'youtu.be') return 'youtube';
    if (host === 'vimeo.com' || host === 'player.vimeo.com') return 'vimeo';
    return null;
  } catch {
    return null;
  }
}

/** Parse newline-separated media links; returns null when any entry is invalid. */
export function parseMediaList(text: string): string[] | null {
  const entries = text.split('\n').map((s) => s.trim()).filter(Boolean);
  for (const entry of entries) {
    if (!isHttpUrl(entry) || detectKind(entry) === null) return null;
  }
  return entries;
}

export function mediaKind(url: string): MediaKind {
  return detectKind(url) ?? 'image';
}

export function embedUrl(url: string): string {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') return `https://www.youtube.com/embed${u.pathname}`;
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (u.pathname === '/watch' && u.searchParams.get('v')) {
        return `https://www.youtube.com/embed/${u.searchParams.get('v')}`;
      }
      if (u.pathname.startsWith('/embed/') || u.pathname.startsWith('/shorts/')) {
        return `https://www.youtube.com/embed${u.pathname.replace('/shorts/', '/embed/')}`;
      }
    }
    if (host === 'vimeo.com') return `https://player.vimeo.com/video${u.pathname}`;
    if (host === 'player.vimeo.com') return u.toString();
  } catch {
    // fall through
  }
  return url;
}
