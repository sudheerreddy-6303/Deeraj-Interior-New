import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSite, media } from '../lib/site.jsx';
import { videoEmbed } from '../pages/Factory.jsx';

// New layouts for the Commercial Projects page (Dec 2026).
// Chosen in pages/CommercialProjects.jsx with CP_STYLE ('A', 'B' or 'C'); '' keeps the old page.
// Photos can be changed in Admin → Website → Page images → "Commercial Projects page".

const Svg = ({ children, size = 26 }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);
const Tick = () => <Svg size={16}><path d="m5 12 5 5 9-10" /></Svg>;

// default photos per sector (index matches SECTORS in CommercialProjects.jsx); '' = no photo yet
export const SECTOR_PHOTOS = ['', '', '', '/img/franchise-lobby-hd.jpg', '/img/franchise-showroom-hd.jpg', '', '/img/franchise-lounge-hd.jpg', ''];

const FACTS = [
  ['250+', 'projects delivered'],
  ['25-year', 'warranty on our work'],
  ['15,000 sq.ft', 'own factory in Medchal'],
  ['8', 'sectors we build for']
];

const STEPS = [
  ['Site visit & brief', 'We measure the space and note how many people use it, what has to fit and when you need to open.'],
  ['Design, 3D & BOQ', 'Layouts, 3D views, material choices and an itemised quotation you can take to your management.'],
  ['Made in our factory', 'Workstations, counters, storage and panels are cut and finished on our CNC lines in Medchal.'],
  ['Site execution', 'One project manager runs civil, electrical, false ceiling, glass and furniture installation.'],
  ['Handover & warranty', 'Snag check with you, final cleaning and a 25-year warranty on our furniture.']
];

const WHY = [
  ['Own factory', 'Furniture made in our 15,000 sq.ft Medchal factory'],
  ['Bulk orders', 'Classrooms, wards and workstations in large quantities'],
  ['On-time handover', 'Work planned around your academic year or opening date'],
  ['One team', 'Design, manufacturing and installation under one roof']
];

function usePhotos() {
  const { img } = useSite();
  const pic = (slot, def) => { const u = img(slot, def); return u && u !== '/' ? u : ''; };
  return {
    hero: pic('commercial.hero', '/img/franchise-lobby-hd.jpg'),
    hero2: pic('commercial.hero2', '/img/franchise-showroom-hd.jpg'),
    factory: pic('commercial.factory', '/img/franchise-factory-hd.jpg'),
    sector: (i) => pic(`commercial.sector.${i + 1}`, SECTOR_PHOTOS[i])
  };
}

/* ---------- sector video (Admin → Website → Commercial videos) ---------- */
// Uploaded MP4/WebM: plays muted on a loop while the card is on screen.
// YouTube / Google Drive link: shows the photo (or YouTube thumbnail) with a play button; tap to play.
function SectorMedia({ i, icon, title, photo }) {
  const { t } = useSite();
  const v = videoEmbed(t(`commercial.video.${i + 1}`));
  const ref = useRef(null);
  const [play, setPlay] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !v || v.kind !== 'video' || !window.IntersectionObserver) return undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) el.play().catch(() => {}); else el.pause(); }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [v && v.src]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!v) return <SectorPhoto src={photo} icon={icon} title={title} />;
  if (v.kind === 'video') {
    return <video ref={ref} className="cpx-vid" src={media(v.src)} poster={photo || undefined} muted loop playsInline preload="metadata" aria-label={`${title} – project video`} />;
  }
  const yt = (v.src.match(/youtube\.com\/embed\/([\w-]{11})/) || [])[1];
  if (play) {
    const src = yt ? `https://www.youtube.com/embed/${yt}?autoplay=1&mute=1&rel=0&playsinline=1&modestbranding=1` : v.src;
    return <iframe className="cpx-vid" src={src} title={`${title} – project video`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />;
  }
  const thumb = photo || (yt ? `https://img.youtube.com/vi/${yt}/hqdefault.jpg` : '');
  return (
    <button type="button" className="cpx-play" onClick={() => setPlay(true)} aria-label={`Play the ${title} video`}>
      {thumb ? <img src={thumb} alt="" loading="lazy" /> : <span className="cpx-noimg"><Svg size={54}>{icon}</Svg></span>}
      <span className="cpx-play-btn"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg></span>
    </button>
  );
}

/* ---------- shared pieces ---------- */
function Crumbs() {
  return <span className="crumbs"><Link to="/">Home</Link>{' / Commercial Projects'}</span>;
}

function Facts({ dark }) {
  return (
    <dl className={'cpx-facts' + (dark ? ' is-dark' : '')}>
      {FACTS.map(([n, l]) => <div key={l}><dt>{n}</dt><dd>{l}</dd></div>)}
    </dl>
  );
}

function SectorPhoto({ src, icon, title }) {
  return src
    ? <img src={src} alt={`${title} interiors by Deeraj Interiors`} loading="lazy" />
    : <span className="cpx-noimg"><Svg size={54}>{icon}</Svg></span>;
}

function Process() {
  return (
    <section className="section cpx-process" id="commercial-process">
      <div className="wrap">
        <div className="cpx-head">
          <p className="eyebrow">How a project runs</p>
          <h2 className="h2">From first visit to handover, one team</h2>
        </div>
        <ol className="cpx-steps">
          {STEPS.map(([t, d], i) => (
            <li key={t}><span className="cpx-n">{i + 1}</span><h3>{t}</h3><p>{d}</p></li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function FactoryBand({ photo }) {
  return (
    <section className="section band cpx-factory">
      <div className="wrap cpx-factory-in">
        <div className="cpx-factory-ph">{photo && <img src={photo} alt="Deeraj Interiors modular factory in Medchal" loading="lazy" />}</div>
        <div>
          <p className="eyebrow">Why institutions choose us</p>
          <h2 className="h2">Made in our own factory, not bought in</h2>
          <p className="lead">Because we manufacture the furniture ourselves, we control the quality, the quantities and the dates.</p>
          <ul className="cpx-why">
            {WHY.map(([b, t]) => <li key={b}><span><Tick /></span><div><b>{b}</b><p>{t}</p></div></li>)}
          </ul>
          <Link className="btn btn-outline" to="/factory">See our factory</Link>
        </div>
      </div>
    </section>
  );
}

function Cta() {
  return (
    <section className="cpx-cta">
      <div className="wrap cpx-cta-in">
        <div>
          <h2>Planning an office, campus or showroom?</h2>
          <p>Send us the floor plan or book a site visit. We reply with a layout and an itemised quotation.</p>
        </div>
        <div className="actions">
          <Link className="btn btn-primary" to="/contact">Request a quote</Link>
          <Link className="btn btn-light" to="/factory#factory-b2b">B2B partnership</Link>
        </div>
      </div>
    </section>
  );
}

/* ---------- A: navy hero + sector explorer ---------- */
function DesignA({ sectors }) {
  const ph = usePhotos();
  const [on, setOn] = useState(0);
  const [icon, title, text, items] = sectors[on];
  return (
    <>
      <section className="cpx-hero-a">
        <div className="wrap cpx-hero-a-in">
          <div>
            <Crumbs />
            <h1>Commercial interiors for offices, campuses and showrooms</h1>
            <p className="lead">Designed by our team, made in our own Medchal factory and installed on site — on time, by one team.</p>
            <div className="actions">
              <Link className="btn btn-primary" to="/contact">Request a quote</Link>
              <Link className="btn btn-light" to="/factory#factory-b2b">B2B partnership</Link>
            </div>
          </div>
          <div className="cpx-hero-a-ph">
            {ph.hero && <img src={ph.hero} alt="Office reception designed by Deeraj Interiors" />}
          </div>
        </div>
        <div className="wrap"><Facts dark /></div>
      </section>

      <section className="section cpx-explore" id="commercial-sectors">
        <div className="wrap">
          <div className="cpx-head">
            <p className="eyebrow">Who we build for</p>
            <h2 className="h2">Pick your sector to see what we deliver</h2>
          </div>
          <div className="cpx-ex">
            <div className="cpx-ex-list" role="tablist" aria-label="Sectors">
              {sectors.map(([ic, t], i) => (
                <button key={t} type="button" role="tab" aria-selected={on === i} className={on === i ? 'on' : ''} onClick={() => setOn(i)}>
                  <Svg size={22}>{ic}</Svg><span>{t}</span>
                </button>
              ))}
            </div>
            <article className="cpx-ex-panel" role="tabpanel">
              <div className="cpx-ex-ph"><SectorPhoto src={ph.sector(on)} icon={icon} title={title} /></div>
              <div className="cpx-ex-tx">
                <h3>{title}</h3>
                <p>{text}</p>
                <h4>Typical scope</h4>
                <ul>{items.map((x) => <li key={x}><Tick />{x}</li>)}</ul>
                <Link className="btn btn-primary" to="/contact">Discuss your project</Link>
              </div>
            </article>
          </div>
        </div>
      </section>
      <Process />
      <FactoryBand photo={ph.factory} />
      <Cta />
    </>
  );
}

/* ---------- B: light editorial + photo cards ---------- */
function DesignB({ sectors }) {
  const ph = usePhotos();
  return (
    <>
      <section className="cpx-hero-b">
        <div className="wrap cpx-hero-b-in">
          <div className="cpx-hero-b-tx">
            <Crumbs />
            <h1>Workspaces and institutions, built by one team</h1>
            <p className="lead">Offices, hospitals, colleges, schools and showrooms across Hyderabad — planned by our designers and made in our own factory.</p>
            <div className="actions">
              <Link className="btn btn-primary" to="/contact">Request a quote</Link>
              <Link className="btn btn-outline" to="/factory#factory-b2b">B2B partnership</Link>
            </div>
            <Facts />
          </div>
          <div className="cpx-hero-b-ph">
            {ph.hero && <img className="p1" src={ph.hero} alt="Office reception designed by Deeraj Interiors" />}
            {ph.hero2 && <img className="p2" src={ph.hero2} alt="Showroom interior by Deeraj Interiors" />}
          </div>
        </div>
      </section>

      <section className="section band" id="commercial-sectors">
        <div className="wrap">
          <div className="cpx-head cpx-head-row">
            <div>
              <p className="eyebrow">Who we build for</p>
              <h2 className="h2">Eight sectors, one way of working</h2>
            </div>
            <Link className="btn btn-primary" to="/contact">Discuss your project</Link>
          </div>
          <div className="cpx-cards">
            {sectors.map(([ic, t, d, items], i) => (
              <article className="cpx-card" key={t}>
                <div className="cpx-card-ph">{/* previous: photo only – <SectorPhoto src={ph.sector(i)} icon={ic} title={t} /> */}<SectorMedia i={i} icon={ic} title={t} photo={ph.sector(i)} /></div>
                <div className="cpx-card-tx">
                  <h3>{t}</h3>
                  <p>{d}</p>
                  <ul>{items.map((x) => <li key={x}>{x}</li>)}</ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <Process />
      <FactoryBand photo={ph.factory} />
      <Cta />
    </>
  );
}

/* ---------- C: keeps the live 3D office, cleaner sections ---------- */
function DesignC({ sectors }) {
  const ph = usePhotos();
  return (
    <>
      <section className="cpx-hero-c">
        <div className="wrap">
          <div className="hero3d">
            <div className="rise">
              <Crumbs />
              <h1 className="h1" style={{ marginTop: 18 }}>Commercial interiors, designed and made in Hyderabad</h1>
              <p className="lead">Offices, showrooms and institutions — designed, made in our own factory and delivered by one team, on time.</p>
              <div className="actions" style={{ marginTop: 26 }}>
                <Link className="btn btn-primary" to="/contact">Request a quote</Link>
                <Link className="btn btn-outline" to="/factory#factory-b2b">B2B partnership</Link>
              </div>
            </div>
            <div className="stage" id="st-services">
              <div className="s-load">Loading 3D office…</div>
              <div className="s-hint"><span className="live" />Live 3D office · drag to look around</div>
            </div>
          </div>
          <Facts />
        </div>
      </section>

      <section className="section band" id="commercial-sectors">
        <div className="wrap">
          <div className="cpx-head">
            <p className="eyebrow">Who we build for</p>
            <h2 className="h2">Sectors we design and deliver for</h2>
          </div>
          <div className="cpx-rows">
            {sectors.map(([ic, t, d, items]) => (
              <article className="cpx-row" key={t}>
                <span className="cpx-row-ic"><Svg>{ic}</Svg></span>
                <div className="cpx-row-t"><h3>{t}</h3><p>{d}</p></div>
                <ul>{items.map((x) => <li key={x}>{x}</li>)}</ul>
              </article>
            ))}
          </div>
        </div>
      </section>
      <Process />
      <FactoryBand photo={ph.factory} />
      <Cta />
    </>
  );
}

export default function CommercialV2({ design, sectors }) {
  if (design === 'A') return <DesignA sectors={sectors} />;
  if (design === 'B') return <DesignB sectors={sectors} />;
  return <DesignC sectors={sectors} />;
}
