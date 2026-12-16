import { useEffect, useRef } from 'react';
import { media } from '../lib/site.jsx';
import { videoEmbed } from '../pages/Factory.jsx';

// One video from Admin → Website → About videos (or any other video slot).
// - Uploaded file / direct .mp4 or .webm link: plays muted on a loop while on screen.
// - YouTube link: plays muted on a loop by itself.
// - Google Drive link: Drive's own player (Drive does not allow muted autoplay, so the visitor taps play).
export default function PageVideo({ value, title, poster, className = '' }) {
  const v = videoEmbed(value);
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.IntersectionObserver) return undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) el.play().catch(() => {}); else el.pause(); }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [v && v.src]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!v) return null;
  if (v.kind === 'video') {
    return <video ref={ref} className={'pv ' + className} src={media(v.src)} poster={poster || undefined} autoPlay muted loop playsInline preload="metadata" aria-label={title} />;
  }
  const yt = (v.src.match(/youtube\.com\/embed\/([\w-]{11})/) || [])[1];
  const src = yt
    ? `https://www.youtube.com/embed/${yt}?autoplay=1&mute=1&loop=1&playlist=${yt}&controls=0&rel=0&playsinline=1&modestbranding=1`
    : v.src; // Google Drive preview player
  return (
    <iframe className={'pv ' + (yt ? 'is-yt ' : 'is-drive ') + className} src={src} title={title}
      allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen loading="lazy" />
  );
}

export const hasVideo = (value) => !!videoEmbed(value);
