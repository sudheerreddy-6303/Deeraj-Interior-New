import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../lib/site.jsx';
import { HERO_SLIDES } from './HeroShowcase.jsx';
import HeroMore from './HeroMore.jsx';

// New home top section (Dec 2026). Photos are always shown complete — never stretched or cut —
// with a soft blurred copy filling any spare space, so phone photos, upright photos and videos
// from Admin → Website → Hero slides all look right on every screen size.
// Chosen in pages/Home.jsx with HERO_STYLE ('A' or 'B'); '' keeps the previous full-screen slider.

const DURATION = 6000;
const Ic = ({ d, size = 22 }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
const ICONS = [
  <><path d="M2 20h20M4 20V9l5 3V9l5 3V6l6 4v10" /></>,
  <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4" /><path d="m9 15 2 2 4-4" /></>,
  <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4" /></>
];
const PREV = <path d="m15 18-6-6 6-6" />;
const NEXT = <path d="m9 18 6-6-6-6" />;

export function useSlides() {
  const site = useSite();
  const slides = site.slides || HERO_SLIDES.map((s) => ({ ...s, img: site.file(s.img) }));
  const n = slides.length;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => { if (i >= n) setI(0); }, [i, n]);
  const go = useCallback((k) => setI(((k % n) + n) % n), [n]);
  useEffect(() => {
    if (paused || reduce || n < 2) return undefined;
    const t = setTimeout(() => go(i + 1), DURATION);
    return () => clearTimeout(t);
  }, [i, paused, reduce, go, n]);
  useEffect(() => {
    const vis = () => setPaused(document.hidden);
    document.addEventListener('visibilitychange', vis);
    return () => document.removeEventListener('visibilitychange', vis);
  }, []);
  return { site, slides, i: Math.min(i, n - 1), go, paused, setPaused, reduce };
}

/** One photo (or video) shown complete, with a blurred copy of itself filling the frame behind it. */
export function Frame({ slides, i }) {
  return (
    <div className="h2-frame">
      {slides.map((s, k) => (
        <div key={k} className={'h2-slide' + (k === i ? ' on' : '')} aria-hidden={k !== i}>
          <img className="h2-fill" src={s.img} alt="" loading={k === 0 ? 'eager' : 'lazy'} />
          {s.video && k === i
            ? <video className="h2-pic" src={s.video} poster={s.img} autoPlay muted loop playsInline />
            : <img className="h2-pic" src={s.img} alt={s.title || ''} loading={k === 0 ? 'eager' : 'lazy'} fetchpriority={k === 0 ? 'high' : undefined} />}
        </div>
      ))}
    </div>
  );
}

export function Copy({ site, dark }) {
  return (
    <>
      <p className="h2-eyebrow">Interior designers in Hyderabad</p>
      <h1 className="h2-title">{site.t('hero.title')} {site.t('hero.with')} <span>{site.t('hero.highlight')}</span></h1>
      <p className="h2-lead">{site.lines('hero.tagline').join(' ')}</p>
      <ul className="h2-services">{site.lines('hero.services').map((x) => <li key={x}>{x}</li>)}</ul>
      <div className="h2-actions">
        <Link className="btn btn-primary" to="/projects">Explore our projects</Link>
        <Link className={'btn ' + (dark ? 'h2-btn-light' : 'btn-outline')} to="/contact">Get a free quote</Link>
      </div>
    </>
  );
}

export function Stats({ site }) {
  return (
    <dl className="h2-stats">
      {[1, 2, 3].map((n, k) => (
        <div key={n}><span className="h2-stat-ic"><Ic d={ICONS[k]} /></span><div><dt>{site.t(`stat${n}.value`)}</dt><dd>{site.t(`stat${n}.label`)}</dd></div></div>
      ))}
    </dl>
  );
}

export function Controls({ slides, i, go, paused }) {
  const s = slides[i] || slides[0];
  return (
    <div className="h2-ctrl">
      <div className="h2-cap">{s.tag && <small>{s.tag}</small>}<b>{s.title}</b></div>
      <div className="h2-nav">
        <span className="h2-count">{String(i + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span>
        <button type="button" onClick={() => go(i - 1)} aria-label="Previous photo"><Ic d={PREV} size={18} /></button>
        <button type="button" onClick={() => go(i + 1)} aria-label="Next photo"><Ic d={NEXT} size={18} /></button>
      </div>
      <div className="h2-bars" role="tablist" aria-label="Choose photo">
        {slides.map((x, k) => (
          <button key={k} type="button" role="tab" aria-selected={k === i} aria-label={x.title} onClick={() => go(k)}>
            <i key={k === i ? `on-${i}` : 'off'} className={k === i ? (paused ? 'fill' : 'run') : k < i ? 'fill' : ''} style={{ animationDuration: `${DURATION}ms` }} />
          </button>
        ))}
      </div>
    </div>
  );
}

export function Thumbs({ slides, i, go }) {
  return (
    <div className="h2-thumbs">
      {slides.map((s, k) => (
        <button key={k} type="button" className={k === i ? 'on' : ''} onClick={() => go(k)} aria-label={`Show ${s.title}`} aria-pressed={k === i}>
          <img src={s.img} alt="" loading="lazy" />
        </button>
      ))}
    </div>
  );
}

/* A — clean navy: text on the left, the photo in a frame on the right, thumbnails below */
function HeroA() {
  const { site, slides, i, go, paused, setPaused } = useSlides();
  return (
    <section className="hx2 h2-a" aria-roledescription="carousel" aria-label="Our projects">
      <div className="wrap h2-a-in">
        <div className="h2-copy"><Copy site={site} dark /></div>
        <div className="h2-media" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <Frame slides={slides} i={i} />
          <Controls slides={slides} i={i} go={go} paused={paused} />
          <Thumbs slides={slides} i={i} go={go} />
        </div>
      </div>
      <div className="h2-stats-band"><div className="wrap"><Stats site={site} /></div></div>
    </section>
  );
}

/* B — immersive: the current photo, blurred and darkened, fills the background; the photo itself
   is shown complete on the right */
function HeroB() {
  const { site, slides, i, go, paused, setPaused } = useSlides();
  return (
    <section className="hx2 h2-b" aria-roledescription="carousel" aria-label="Our projects">
      <div className="h2-b-bg" aria-hidden="true">
        {slides.map((s, k) => <img key={k} className={k === i ? 'on' : ''} src={s.img} alt="" loading={k === 0 ? 'eager' : 'lazy'} />)}
      </div>
      <div className="wrap h2-b-in">
        <div className="h2-copy"><Copy site={site} dark /></div>
        <div className="h2-media" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <Frame slides={slides} i={i} />
          <Controls slides={slides} i={i} go={go} paused={paused} />
        </div>
      </div>
      <div className="h2-stats-band"><div className="wrap"><Stats site={site} /></div></div>
    </section>
  );
}

export default function HeroV2({ design, shop }) {
  if (['C', 'D', 'E', 'F', 'G', 'H'].includes(design)) return <HeroMore design={design} shop={shop} />;
  return design === 'B' ? <HeroB /> : <HeroA />;
}
