import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSlides, Frame, Copy, Stats, Controls } from './HeroV2.jsx';
import { useSite } from '../lib/site.jsx';
import { HeroShopRail, HeroShopCard } from './HeroShop.jsx';

// More home top-section designs (Dec 2026): C, D, E, F, G. Same photos, text and numbers
// from Admin → Website (Hero slides, Text & contact). Photos are never stretched.

const Ic = ({ d, size = 20 }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
const PREV = <path d="m15 18-6-6 6-6" />;
const NEXT = <path d="m9 18 6-6-6-6" />;
const at = (slides, k) => slides[((k % slides.length) + slides.length) % slides.length];

/* C — light, centred: big heading in the middle, a row of complete project photos underneath */
function HeroC() {
  const { site, slides, i, go, setPaused } = useSlides();
  const show = [-1, 0, 1].map((d) => ({ s: at(slides, i + d), k: (((i + d) % slides.length) + slides.length) % slides.length, d }));
  return (
    <section className="hx3 h3-c" aria-roledescription="carousel" aria-label="Our projects">
      <div className="wrap h3-c-head">
        <p className="h3-eyebrow">Interior designers in Hyderabad</p>
        <h1 className="h3-title">{site.t('hero.title')} {site.t('hero.with')} <span>{site.t('hero.highlight')}</span></h1>
        <p className="h3-lead">{site.lines('hero.tagline').join(' ')}</p>
        <div className="h3-actions">
          <Link className="btn btn-primary" to="/projects">Explore our projects</Link>
          <Link className="btn btn-outline" to="/contact">Get a free quote</Link>
        </div>
      </div>
      <div className="h3-c-row" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        {show.map(({ s, k, d }) => (
          <button key={`${k}-${d}`} type="button" className={'h3-c-card' + (d === 0 ? ' on' : '')} onClick={() => go(k)} aria-label={`Show ${s.title}`}>
            <img src={s.img} alt={d === 0 ? s.title : ''} />
            <span className="h3-c-cap"><small>{s.tag}</small>{s.title}</span>
          </button>
        ))}
      </div>
      <div className="wrap h3-c-nav">
        <button type="button" onClick={() => go(i - 1)} aria-label="Previous photo"><Ic d={PREV} /></button>
        <span>{String(i + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span>
        <button type="button" onClick={() => go(i + 1)} aria-label="Next photo"><Ic d={NEXT} /></button>
      </div>
      <div className="wrap"><Stats site={site} /></div>
    </section>
  );
}

/* D — warm light split: text left, a mosaic of three photos right (one large, two small) */
function HeroD() {
  const { site, slides, i, go, setPaused } = useSlides();
  const big = at(slides, i); const s1 = at(slides, i + 1); const s2 = at(slides, i + 2);
  return (
    <section className="hx3 h3-d" aria-roledescription="carousel" aria-label="Our projects">
      <div className="wrap h3-d-in">
        <div className="h3-d-copy">
          <p className="h3-eyebrow">Interior designers in Hyderabad</p>
          <h1 className="h3-title">{site.t('hero.title')} {site.t('hero.with')} <span>{site.t('hero.highlight')}</span></h1>
          <p className="h3-lead">{site.lines('hero.tagline').join(' ')}</p>
          <ul className="h3-ticks">{site.lines('hero.services').map((x) => <li key={x}><Ic d={<path d="m5 12 5 5 9-10" />} size={16} />{x}</li>)}</ul>
          <div className="h3-actions">
            <Link className="btn btn-primary" to="/projects">Explore our projects</Link>
            <Link className="btn btn-outline" to="/contact">Get a free quote</Link>
          </div>
        </div>
        <div className="h3-d-mosaic" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <figure className="h3-d-big" key={`b${i}`}><img src={big.img} alt={big.title} /><figcaption><small>{big.tag}</small>{big.title}</figcaption></figure>
          <button type="button" className="h3-d-sm" key={`s1${i}`} onClick={() => go(i + 1)} aria-label={`Show ${s1.title}`}><img src={s1.img} alt="" /></button>
          <button type="button" className="h3-d-sm" key={`s2${i}`} onClick={() => go(i + 2)} aria-label={`Show ${s2.title}`}><img src={s2.img} alt="" /></button>
          <div className="h3-d-badge"><b>{site.t('stat2.value')}</b><span>{site.t('stat2.label')}</span></div>
        </div>
      </div>
      <div className="h3-d-band"><div className="wrap"><Stats site={site} /></div></div>
    </section>
  );
}

/* E — full-width photo banner done right: a shorter banner (no zoom, no heavy crop),
   text in a solid panel so it is always readable */
function HeroE() {
  const { site, slides, i, go, paused } = useSlides();
  return (
    <section className="hx3 h3-e" aria-roledescription="carousel" aria-label="Our projects">
      <div className="h3-e-stage">
        {slides.map((s, k) => (
          <div key={k} className={'h3-e-slide' + (k === i ? ' on' : '')} aria-hidden={k !== i}>
            {s.video && k === i ? <video src={s.video} poster={s.img} autoPlay muted loop playsInline /> : <img src={s.img} alt="" loading={k === 0 ? 'eager' : 'lazy'} />}
          </div>
        ))}
        <div className="wrap h3-e-in">
          <div className="h3-e-panel"><Copy site={site} dark /></div>
          <div className="h3-e-ctrl"><Controls slides={slides} i={i} go={go} paused={paused} /></div>
        </div>
      </div>
      <div className="h2-stats-band h3-e-band"><div className="wrap"><Stats site={site} /></div></div>
    </section>
  );
}

/* F — white, photo-first: large rounded photo on the right with floating number cards */
function HeroF() {
  const { site, slides, i, go, paused, setPaused } = useSlides();
  return (
    <section className="hx3 h3-f" aria-roledescription="carousel" aria-label="Our projects">
      <div className="wrap h3-f-in">
        <div className="h3-f-copy">
          <p className="h3-eyebrow">Interior designers in Hyderabad</p>
          <h1 className="h3-title">{site.t('hero.title')} {site.t('hero.with')} <span>{site.t('hero.highlight')}</span></h1>
          <p className="h3-lead">{site.lines('hero.tagline').join(' ')}</p>
          <ul className="h3-chips">{site.lines('hero.services').map((x) => <li key={x}>{x}</li>)}</ul>
          <div className="h3-actions">
            <Link className="btn btn-primary" to="/projects">Explore our projects</Link>
            <Link className="btn btn-outline" to="/contact">Get a free quote</Link>
          </div>
        </div>
        <div className="h3-f-media" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <Frame slides={slides} i={i} />
          <div className="h3-f-card c1"><b>{site.t('stat1.value')}</b><span>{site.t('stat1.label')}</span></div>
          <div className="h3-f-card c2"><b>{site.t('stat3.value')}</b><span>{site.t('stat3.label')}</span></div>
          <div className="h3-f-ctrl"><Controls slides={slides} i={i} go={go} paused={paused} /></div>
        </div>
      </div>
    </section>
  );
}

/* G — dark, film strip: heading on top, every project photo in a slowly moving strip below */
function HeroG() {
  const { site, slides } = useSlides();
  const strip = [...slides, ...slides];
  return (
    <section className="hx3 h3-g" aria-label="Our projects">
      <div className="wrap h3-g-head">
        <div>
          <p className="h3-eyebrow">Interior designers in Hyderabad</p>
          <h1 className="h3-title">{site.t('hero.title')} {site.t('hero.with')} <span>{site.t('hero.highlight')}</span></h1>
        </div>
        <div className="h3-g-side">
          <p className="h3-lead">{site.lines('hero.tagline').join(' ')}</p>
          <div className="h3-actions">
            <Link className="btn btn-primary" to="/projects">Explore our projects</Link>
            <Link className="btn h2-btn-light" to="/contact">Get a free quote</Link>
          </div>
        </div>
      </div>
      <div className="h3-g-strip" aria-hidden="true">
        <div className="h3-g-track" style={{ animationDuration: `${slides.length * 9}s` }}>
          {strip.map((s, k) => (
            <figure key={k}><img src={s.img} alt="" loading={k < 3 ? 'eager' : 'lazy'} /><figcaption><small>{s.tag}</small>{s.title}</figcaption></figure>
          ))}
        </div>
      </div>
      <div className="h2-stats-band"><div className="wrap"><Stats site={site} /></div></div>
    </section>
  );
}


/* H — full-width warm photo with the heading on the left and a frosted number bar at the bottom
   (Dec 2026, from the sample picture). Photo: Admin → Page images → "Home page – top photo".
   Texts: Admin → Text & contact (empty = the words below). */
// true = always show the complete photo (Dec 2026); false = fill the whole area and trim the photo edges (previous)
const H_FULL_PHOTO = true;
const H_DEFAULTS = {
  'heroH.line1': 'Transform Your Space', 'heroH.line2': 'Into a', 'heroH.highlight': 'Dream Home',
  'heroH.services': 'Modular Kitchens | Wardrobes | Turnkey Interiors', 'heroH.sub': 'for Homes & Businesses',
  'heroH.btn': 'Explore Our Designs', 'heroH.place': 'Hyderabad', 'heroH.placeSub': '& Beyond'
};
const H_ICONS = [
  <><path d="M2 20h20M4 20V9l5 3V9l5 3V6l6 4v10" /><path d="M8 16h.01M12 16h.01M16 16h.01" /></>,
  <><rect x="5" y="3" width="14" height="18" rx="1" /><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M11 21v-3h2v3" /></>,
  <><path d="M6 3h12l4 6-10 12L2 9z" /><path d="M2 9h20M12 21 8 9l4-6 4 6z" /></>,
  <><path d="M12 22s7-6.1 7-12a7 7 0 0 0-14 0c0 5.9 7 12 7 12z" /><circle cx="12" cy="10" r="2.5" /></>
];
function HeroH({ shop }) {
  const site = useSite();
  const { t, img } = site;
  const tx = (k) => t(k) || H_DEFAULTS[k];
  // your own photos: Admin → Website → Hero slides (they fade one to the next);
  // with no slides saved there, the single photo from Page images → "Home page – Top photo" is used
  const own = Array.isArray(site.slides) ? site.slides.filter((x) => x && (x.img || x.video)) : [];
  const bgs = own.length ? own : [{ img: img('home.hero.bg', '/img/franchise-living-hd.jpg'), title: '' }];
  const [cur, setCur] = useState(0);
  const [ars, setArs] = useState({}); // each photo's own width ÷ height, so the whole photo can be shown
  const reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => { if (cur >= bgs.length) setCur(0); }, [cur, bgs.length]);
  const onSize = (k) => (e) => {
    const el = e.currentTarget; const w = el.naturalWidth || el.videoWidth; const h = el.naturalHeight || el.videoHeight;
    const key = (bgs[k] && (bgs[k].img || bgs[k].video)) || k;
    if (w && h) setArs((a) => (a[key] ? a : { ...a, [key]: w / h }));
  };
  const curBg = bgs[cur] || bgs[0];
  useEffect(() => {
    if (bgs.length < 2 || reduce) return undefined;
    const id = setTimeout(() => setCur((c) => (c + 1) % bgs.length), 6000);
    return () => clearTimeout(id);
  }, [cur, bgs.length, reduce]);
  const stats = [
    [H_ICONS[1], t('stat2.value'), t('stat2.label')],
    [H_ICONS[0], t('stat1.value'), t('stat1.label')],
    [H_ICONS[2], t('stat3.value'), t('stat3.label')],
    [H_ICONS[3], tx('heroH.place'), tx('heroH.placeSub')]
  ];
  return (
    <section className={'hx3 h3-h' + (H_FULL_PHOTO ? ' is-full' : '') + (shop ? ` has-shop-${shop}` : '')} style={{ '--ar': ars[curBg.img || curBg.video] || 1.5 }} aria-label="Deeraj Interiors">
      {/* previous (one photo only): <img className="h3-h-bg" src={img('home.hero.bg', '/img/franchise-living-hd.jpg')} alt="" fetchpriority="high" /> */}
      <div className="h3-h-media">
        {H_FULL_PHOTO && curBg.img && <img className="h3-h-fill" src={curBg.img} alt="" aria-hidden="true" />}
        {bgs.map((b, k) => (b.video && k === cur
          ? <video key={k} className="h3-h-bg on" src={b.video} poster={b.img || undefined} autoPlay muted loop playsInline onLoadedMetadata={onSize(k)} />
          : <img key={k} className={'h3-h-bg' + (k === cur ? ' on' : '')} src={b.img} alt="" loading={k === 0 ? 'eager' : 'lazy'} fetchpriority={k === 0 ? 'high' : undefined} onLoad={onSize(k)} />))}
        <div className="h3-h-shade" aria-hidden="true" />
      </div>
      <div className="wrap h3-h-in">
        <div className="h3-h-copy">
          <h1 className="h3-h-title">{tx('heroH.line1')}<br />{tx('heroH.line2')} <span>{tx('heroH.highlight')}</span></h1>
          <p className="h3-h-services">{tx('heroH.services')}</p>
          <p className="h3-h-sub">{tx('heroH.sub')}</p>
          <Link className="h3-h-btn" to="/projects">{tx('heroH.btn')}
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </Link>
        </div>
        {shop === 'card' && <HeroShopCard />}
        {shop === 'rail' && <HeroShopRail />}
        {bgs.length > 1 && (
          <div className="h3-h-dots" role="tablist" aria-label="Choose photo">
            {bgs.map((b, k) => <button key={k} type="button" role="tab" aria-selected={k === cur} aria-label={b.title || `Photo ${k + 1}`} className={k === cur ? 'on' : ''} onClick={() => setCur(k)} />)}
          </div>
        )}
        <dl className="h3-h-stats">
          {stats.map(([ic, v, l], k) => (
            <div key={k}><Ic d={ic} size={26} /><span><dt>{v}</dt><dd>{l}</dd></span></div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export default function HeroMore({ design, shop }) {
  if (design === 'C') return <HeroC />;
  if (design === 'D') return <HeroD />;
  if (design === 'E') return <HeroE />;
  if (design === 'F') return <HeroF />;
  if (design === 'H') return <HeroH shop={shop} />;
  return <HeroG />;
}
