import type { ReactNode } from 'react';
import { isHttpUrl, mediaKind, embedUrl } from '../lib/media';

// Product description with simple formatting. One item per line:
//   # Big heading      ## Smaller heading      ### Small heading
//   - bullet point
//   plain text         **bold** inside text
//   https://...jpg     image link  (or ![alt](https://...))
//   https://youtu.be/…  YouTube / Vimeo / .mp4 video link
// Any number of images and videos, in any order. A blank line starts a new paragraph.

const IMG_MD = /^!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)$/;
const isMedia = (s: string) => isHttpUrl(s) && /^(https?:\/\/)\S+$/.test(s);

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4
      ? <strong key={i} className="font-black text-ink">{part.slice(2, -2)}</strong>
      : part,
  );
}

function Media({ url, alt }: { url: string; alt: string }) {
  const kind = mediaKind(url);
  if (kind === 'image') {
    return <img src={url} alt={alt} loading="lazy" decoding="async" className="w-full rounded-2xl object-cover" />;
  }
  if (kind === 'video') {
    return <video src={url} controls preload="none" className="w-full rounded-2xl bg-black" />;
  }
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
      <iframe
        src={embedUrl(url)}
        title={alt}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="absolute inset-0 h-full w-full"
      />
    </div>
  );
}

export function RichDescription({ text, name = 'Product' }: { text: string; name?: string }) {
  const out: ReactNode[] = [];
  let para: string[] = [];
  let list: string[] = [];
  let k = 0;

  const flushPara = () => {
    if (para.length) {
      out.push(
        <p key={k++} className="leading-relaxed text-neutral-600">
          {para.map((l, i) => <span key={i}>{i > 0 && <br />}{inline(l)}</span>)}
        </p>,
      );
      para = [];
    }
  };
  const flushList = () => {
    if (list.length) {
      out.push(
        <ul key={k++} className="list-disc space-y-1 pl-5 text-neutral-600">
          {list.map((l, i) => <li key={i}>{inline(l)}</li>)}
        </ul>,
      );
      list = [];
    }
  };

  for (const raw of (text || '').split('\n')) {
    const line = raw.trim();
    if (!line) { flushPara(); flushList(); continue; }

    const md = line.match(IMG_MD);
    const h = line.match(/^(#{1,3})\s+(.+)$/);
    const li = line.match(/^[-•]\s+(.+)$/);

    if (md || isMedia(line)) {
      flushPara(); flushList();
      const url = md ? md[2] : line;
      out.push(<Media key={k++} url={url} alt={md?.[1] || `${name} ${k}`} />);
    } else if (h) {
      flushPara(); flushList();
      const size = h[1].length;
      const cls = size === 1 ? 'text-2xl md:text-3xl' : size === 2 ? 'text-xl md:text-2xl' : 'text-lg';
      out.push(<p key={k++} role="heading" aria-level={size + 1} className={`${cls} font-black leading-tight text-ink`}>{inline(h[2])}</p>);
    } else if (li) {
      flushPara();
      list.push(li[1]);
    } else {
      flushList();
      para.push(line);
    }
  }
  flushPara(); flushList();

  return <div className="space-y-4">{out}</div>;
}
