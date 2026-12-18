import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { media } from '../lib/site.jsx';
import { videoEmbed } from '../pages/Factory.jsx';

// Video card with cover photo, caption, big play button and its own control bar (Dec 2026).
// Uploaded files and direct .mp4 links use these controls; YouTube / Google Drive links
// show the cover first and open their own player inside the card when tapped.

const I = ({ d, fill }) => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'} stroke={fill ? 'none' : 'currentColor'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
const PLAY = <path d="M8 5.5v13l10.5-6.5z" />;
const PAUSE = <><rect x="6.5" y="5" width="3.6" height="14" rx="1" /><rect x="13.9" y="5" width="3.6" height="14" rx="1" /></>;
const NEXT = <><path d="M6 5.5v13l9-6.5z" /><rect x="16" y="5.5" width="2.6" height="13" rx="1" /></>;
const VOL = <><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /></>;
const MUTE = <><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" /><path d="m16 10 5 5M21 10l-5 5" /></>;
const FULL = <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />;

const clock = (s) => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

const VideoCard = forwardRef(function VideoCard({ value, title, caption, tag, poster, onNext, onPlay, ambient }, outer) {
  const v = videoEmbed(value);
  const box = useRef(null);
  const vid = useRef(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const [vol, setVol] = useState(1);
  const [muted, setMuted] = useState(false);

  useImperativeHandle(outer, () => ({
    play: () => { setStarted(true); if (vid.current) vid.current.play().catch(() => {}); },
    pause: () => { if (vid.current) vid.current.pause(); }
  }));
  useEffect(() => { if (vid.current) { vid.current.volume = vol; vid.current.muted = muted || vol === 0; } }, [vol, muted]);

  if (!v) return null;
  const isFile = v.kind === 'video';
  const yt = (v.src.match(/youtube\.com\/embed\/([\w-]{11})/) || [])[1];
  const cover = poster || (yt ? `https://img.youtube.com/vi/${yt}/hqdefault.jpg` : '');

  // ambient (Dec 2026): plays by itself, always muted, loops forever, no controls or play button
  if (ambient) {
    const keepMuted = (el) => { if (el) { el.muted = true; el.defaultMuted = true; el.volume = 0; const p = el.play(); if (p) p.catch(() => {}); } };
    return (
      <div className="vcard is-ambient is-started is-playing">
        {isFile && (
          <video ref={keepMuted} src={media(v.src)} poster={poster || undefined} autoPlay muted loop playsInline preload="auto"
            disablePictureInPicture controlsList="nodownload nofullscreen noremoteplayback" onVolumeChange={(e) => { if (!e.target.muted) e.target.muted = true; }}
            onEnded={(e) => { e.target.currentTime = 0; e.target.play().catch(() => {}); }} aria-label={title} />
        )}
        {!isFile && (
          <iframe src={yt ? `https://www.youtube.com/embed/${yt}?autoplay=1&mute=1&loop=1&playlist=${yt}&controls=0&rel=0&playsinline=1&modestbranding=1&disablekb=1&fs=0&iv_load_policy=3` : v.src} title={title}
            allow="autoplay; encrypted-media" referrerPolicy="strict-origin-when-cross-origin" tabIndex={-1} />
        )}
        {caption && (tag ? <span className="vcard-tag"><span className="dot" />{caption}</span> : <span className="vcard-cap">{caption}</span>)}
      </div>
    );
  }

  const start = () => {
    setStarted(true);
    if (onPlay) onPlay();
    if (isFile && vid.current) vid.current.play().catch(() => {});
  };
  const toggle = () => { const el = vid.current; if (!el) return; if (el.paused) { if (onPlay) onPlay(); el.play().catch(() => {}); } else el.pause(); };
  const seek = (e) => { const el = vid.current; if (el && dur) { el.currentTime = (Number(e.target.value) / 1000) * dur; setTime(el.currentTime); } };
  const full = () => {
    const el = box.current; if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else if (el.requestFullscreen) el.requestFullscreen();
    else if (vid.current && vid.current.webkitEnterFullscreen) vid.current.webkitEnterFullscreen(); // iPhone
  };
  const pct = dur ? (time / dur) * 100 : 0;

  return (
    <div ref={box} className={'vcard' + (started ? ' is-started' : '') + (playing ? ' is-playing' : '')}>
      {isFile && (
        <video ref={vid} src={media(v.src) + (poster ? '' : '#t=0.1')} poster={poster || undefined} playsInline preload="metadata"
          onClick={toggle} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => setTime(e.target.currentTime)} onLoadedMetadata={(e) => setDur(e.target.duration)} onDurationChange={(e) => setDur(e.target.duration)}
          aria-label={title} />
      )}
      {!isFile && started && (
        <iframe src={yt ? `https://www.youtube.com/embed/${yt}?autoplay=1&rel=0&playsinline=1&modestbranding=1` : v.src} title={title}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
      )}
      {!isFile && !started && (cover ? <img className="vcard-cover" src={cover} alt="" loading="lazy" /> : <span className="vcard-cover is-empty" />)}

      {caption && !(started && !isFile) && !playing && (
        tag ? <span className="vcard-tag"><span className="dot" />{caption}</span> : <span className="vcard-cap">{caption}</span>
      )}

      {!(started && !isFile) && !playing && (
        <button type="button" className="vcard-big" onClick={started ? toggle : start} aria-label={`Play ${title}`}><I d={PLAY} fill /></button>
      )}

      {isFile && (
        <div className="vcard-bar">
          <input className="vcard-seek" type="range" min="0" max="1000" step="1" value={Math.round(pct * 10)} onChange={seek} aria-label="Seek" style={{ '--p': pct + '%' }} />
          <div className="vcard-row">
            <button type="button" onClick={started ? toggle : start} aria-label={playing ? 'Pause' : 'Play'}><I d={playing ? PAUSE : PLAY} fill /></button>
            {onNext && <button type="button" onClick={onNext} aria-label="Next video"><I d={NEXT} fill /></button>}
            <span className="vcard-time">{clock(time)} / {clock(dur)}</span>
            <span className="vcard-sp" />
            <button type="button" onClick={() => setMuted((m) => !m)} aria-label={muted || vol === 0 ? 'Unmute' : 'Mute'}><I d={muted || vol === 0 ? MUTE : VOL} /></button>
            <input className="vcard-vol" type="range" min="0" max="100" value={muted ? 0 : Math.round(vol * 100)} onChange={(e) => { setVol(Number(e.target.value) / 100); setMuted(false); }} aria-label="Volume" style={{ '--p': (muted ? 0 : vol * 100) + '%' }} />
            <button type="button" onClick={full} aria-label="Full screen"><I d={FULL} /></button>
          </div>
        </div>
      )}
    </div>
  );
});

export default VideoCard;
