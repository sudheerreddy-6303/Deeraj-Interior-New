import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
// previous: import { releaseStage } from '../three/engine.js';
import { loadEngine } from '../lib/engine-loader.js';
import { useSite } from '../lib/site.jsx';
import usePage from '../lib/usePage.js';
import PageVideo, { hasVideo } from '../components/PageVideo.jsx';
import VideoCard from '../components/VideoCard.jsx';
import { OfficeSection, ProcessSection, TurnkeySection, RenovationSection } from './Services.jsx';

// About page. Content and layout come from the Deeraj Interiors design; 3D stages and
// animations are attached by usePage() after the page renders.
// "Suchitra-Kompally Experience Center" → ["Suchitra-Kompally", "Experience Center"]
const splitLoc = (name) => {
  const m = /^(.*?)\s+((?:Modular\s+)?Factory|Experience\s+Cent(?:er|re)|Showroom|Office)$/i.exec(String(name || '').trim());
  return m ? [m[1], m[2]] : [name, ''];
};

// Mr. Seshagiri Raju card in the leadership section (set false to hide the whole card)
const SHOW_CEO = true; // card shown again; only the "CEO & Co-Founder" title is hidden

// About Us top videos layout (Dec 2026)
const VID_LAYOUT = 'wide'; // Dec 2026: both videos side by side, full screen width ('single' = one big video with branch buttons; '' = previous)
// videos at the very top of the page, heading underneath (true, Dec 2026); false = heading first (previous)
const VIDS_FIRST = true;
// branch videos play by themselves, always muted, loop forever, no controls (true, Dec 2026); false = cards with play button and controls (previous)
const VIDS_AMBIENT = true;

export default function About() {
  const ref = usePage('about');
  const { img, wa, locations, t } = useSite(); // photos from the database (Admin → Website → Page images)
  // two videos side by side in the top section (Admin → Website → About videos); none added = the live 3D wardrobe as before
  // previous: const heroVideos = [t('about.video.1'), t('about.video.2')].filter(hasVideo);
  const VID_DEFAULTS = [
    // Dec 2026: branch names (previous: 'About Deeraj Interiors — Precision Design Experts' / 'Live 3D — built panel by panel')
    { caption: 'Suchitra-Kompally Experience Centre', tag: 'yes', poster: '/img/living-1.jpg' },
    { caption: 'Nanakramguda-Hitech City Experience Centre', tag: 'yes', poster: '/img/kitchen-2.jpg' }
  ];
  const heroVideos = [1, 2].map((n, i) => {
    const cap = t(`about.video.${n}.caption`);
    const tag = t(`about.video.${n}.tag`);
    return { n, value: t(`about.video.${n}`), caption: cap === '-' ? '' : cap || VID_DEFAULTS[i].caption, tag: (tag || VID_DEFAULTS[i].tag) === 'yes', poster: img(`about.video.${n}.poster`, VID_DEFAULTS[i].poster) };
  }).filter((x) => hasVideo(x.value));
  const cardRefs = [useRef(null), useRef(null)];
  // video layout: 'wide' (both side by side, full screen width), 'single' (one big full-width video with
  // branch buttons), '' = previous (two cards inside the page width). Preview: /about?vids=wide | single | old
  const vidQ = new URLSearchParams(useLocation().search).get('vids');
  const vidLayout = vidQ === 'old' ? '' : (['wide', 'single'].includes(vidQ) ? vidQ : VID_LAYOUT);
  const [vidSel, setVidSel] = useState(0);
  const playOnly = (i) => cardRefs.forEach((r, k) => { if (k !== i && r.current) r.current.pause(); }); // one video with sound at a time
  const playNext = (i) => { const j = (i + 1) % heroVideos.length; playOnly(j); if (cardRefs[j].current) cardRefs[j].current.play(); };
  useEffect(() => { if (heroVideos.length) loadEngine().then((m) => m.releaseStage('st-about')).catch(() => {}); }, [heroVideos.length]); // previous: releaseStage('st-about') directly // stop the 3D wardrobe when videos are shown
  return (
    <div ref={ref} className="page" id="p-about" data-page="about">
      <section className={'ab2-hero' + (VIDS_FIRST && heroVideos.length ? ' vids-first' : '')}>
        <div className="wrap">
          <div className={'ab2-hero-grid' + (heroVideos.length ? ' has-vcards' : '')}>
            <div className="rise">
              <span className="crumbs">
                <Link to="/">Home</Link>
                {" / About Us"}
              </span>
              <p className="eyebrow" style={{ marginTop: "18px" }}>Established Excellence · Hyderabad</p>
              <h1 className="ab2-title">About Deeraj Interiors</h1>
              <p className="ab2-sub">Precision Design Experts</p>
              <div className="actions" style={{ marginTop: "30px" }}>
                <Link className="btn btn-primary" to="/contact">Inquire About Your Project</Link>
                <Link className="btn btn-ghost" to="/about#about-team">Meet the team</Link>
              </div>
            </div>
            {heroVideos.length ? (
              <div key="hero-videos" className={'ab2-vcards n-' + heroVideos.length + (vidLayout ? ` is-${vidLayout}` : '')}>
                {vidLayout === 'single' && heroVideos.length > 1 && (
                  <div className="ab2-vswitch" role="tablist" aria-label="Choose branch video">
                    {heroVideos.map((v, i) => (
                      <button key={v.n} type="button" role="tab" aria-selected={vidSel === i} className={vidSel === i ? 'on' : ''}
                        onClick={() => { playOnly(-1); setVidSel(i); }}>{v.caption || `Video ${v.n}`}</button>
                    ))}
                  </div>
                )}
                {/* previous (silent looping videos): {heroVideos.map((v, i) => <div className="ab2-vid" key={i}><PageVideo value={v} title={`Deeraj Interiors video ${i + 1}`} /></div>)} */}
                {heroVideos.map((v, i) => (vidLayout === 'single' && i !== Math.min(vidSel, heroVideos.length - 1)) ? null : (
                  <VideoCard key={v.n} ref={cardRefs[i]} value={v.value} title={v.caption || `Deeraj Interiors video ${v.n}`} caption={v.caption} tag={v.tag} poster={v.poster}
                    ambient={VIDS_AMBIENT}
                    onPlay={() => playOnly(i)} onNext={heroVideos.length > 1 ? () => (vidLayout === 'single' ? setVidSel((i + 1) % heroVideos.length) : playNext(i)) : undefined} />
                ))}
              </div>
            ) : (
              <div key="hero-3d" className="stage" id="st-about">
                <div className="s-load">Loading 3D wardrobe…</div>
                <div className="s-hint">
                  <span className="live" />
                  Live 3D · built panel by panel
                </div>
              </div>
            )}
          </div>
          <div className="ab2-stats">
            <div>
              <b data-count="15000">15,000</b>
              <span>sq.ft Modular Factory</span>
            </div>
            <div>
              <b>
                <span data-count="250">250</span>
                +
              </b>
              <span>Happy Customers</span>
            </div>
            <div>
              <b>
                <span data-count="250">250</span>
                +
              </b>
              <span>Projects Execution</span>
            </div>
            <div>
              <b data-count="140000">1,40,000</b>
              <span>SFT Work Execution</span>
            </div>
          </div>
        </div>
      </section>
      <section className="section ab2-statement" id="about-story">
        <div className="wrap">
          <span className="ab2-since">
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            Since 2021
          </span>
          <h2 className="ab2-st-title">
            {"Interior Designers in Hyderabad Bridging "}
            <em>Vision</em>
            {" and "}
            <em>Reality</em>
            .
          </h2>
          <p className="ab2-st-lead">
            Deeraj Interiors is a leading interior design company in Hyderabad. We deliver modular kitchens, wardrobes, office interiors, and complete turnkey solutions with precision manufacturing.
          </p>
          <div className="ab2-strip">
            <figure className="ph">
              <img src={img('about.1', '/img/kitchen-2.jpg')} alt="Modular kitchen by Deeraj Interiors" loading="lazy" />
              <figcaption>Modular kitchens</figcaption>
            </figure>
            <figure className="ph">
              <img src={img('about.2', '/img/wardrobe-2.jpg')} alt="Sliding wardrobe by Deeraj Interiors" loading="lazy" />
              <figcaption>Wardrobes</figcaption>
            </figure>
            <figure className="ph">
              <img src={img('about.3', '/img/bedroom-1.jpg')} alt="Bedroom interior by Deeraj Interiors" loading="lazy" />
              <figcaption>Turnkey homes</figcaption>
            </figure>
          </div>
        </div>
      </section>
      <section className="section band" style={{ paddingTop: "88px" }}>
        <div className="wrap">
          <div className="ab2-vm">
            <article className="ab2-tile vision">
              <span className="ab2-ic">
                <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </span>
              <h3>The Vision</h3>
              <p>To become the definitive execution partner for architects and developers across Telangana.</p>
            </article>
            <article className="ab2-tile mission">
              <span className="ab2-ic">
                <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="5" />
                  <circle cx="12" cy="12" r="1" />
                </svg>
              </span>
              <h3>The Mission</h3>
              <p>To scale craftsmanship and deliver 100+ quality-controlled projects annually.</p>
            </article>
          </div>
          {/* all experience centres + factory (from Admin → Website → Text & contact) */}
          <div className="ab2-visits">
            {locations.map((l) => (
              <div className="ab2-visit" key={l.name}>
              <span className="ab2-pin">
                <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s7-6.1 7-12a7 7 0 0 0-14 0c0 5.9 7 12 7 12z" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
              </span>
                <span>
                  <small>{splitLoc(l.name)[1] || 'Visit us'}</small>
                  <b>{splitLoc(l.name)[0]}</b>
                </span>
                {l.map ? <a className="btn btn-outline" href={l.map} target="_blank" rel="noreferrer">Plan a visit</a> : <Link className="btn btn-outline" to="/contact">Plan a visit</Link>}
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section" id="about-team">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="eyebrow">The Visionaries</p>
              <h2 className="h2">Leadership Team</h2>
            </div>
          </div>
          <div className="ab2-team">
            <div className="ab2-tabs" role="tablist" aria-label="Leadership team" aria-orientation="vertical">
              <button type="button" role="tab" id="lt-1" aria-selected="true" aria-controls="lp-1" tabIndex="0">
                <img src={img('about.4', '/img/team-shanthi.jpg')} alt="" />
                <span>
                  <b>Ms. Shanthi</b>
                  <small>{"Founder & Managing Director"}</small>
                </span>
              </button>
              <button type="button" role="tab" id="lt-2" aria-selected="false" aria-controls="lp-2" tabIndex="-1">
                <span className="ab2-av">S</span>
                <span>
                  <b>Mr. Sunder</b>
                  <small>Director – Operations | Sales | Execution</small>
                </span>
              </button>
              {SHOW_CEO && (
              <button type="button" role="tab" id="lt-3" aria-selected="false" aria-controls="lp-3" tabIndex="-1">
                <img src={img('about.5', '/img/team-seshagiri.jpg')} alt="" />
                <span>
                  <b>Mr. Seshagiri Raju</b>
                  {/* <small>{"CEO & Co-Founder"}</small> */}
                  <small>Co-Founder</small>
                </span>
              </button>
              )}
            </div>
            <div className="ab2-panels">
              <article className="ab2-panel" role="tabpanel" id="lp-1" aria-labelledby="lt-1" tabIndex="0">
                <div className="ab2-photo">
                  <img src={img('about.6', '/img/team-shanthi.jpg')} alt="Ms. Shanthi, Founder and Managing Director of Deeraj Interiors" />
                </div>
                <div className="ab2-ptext">
                  <span className="role">{"Founder & Managing Director"}</span>
                  <h3>Ms. Shanthi</h3>
                  <p>
                    Ms. Shanthi’s leadership at Deeraj Interiors is defined by a commitment to operational rigor. By integrating advanced modular manufacturing processes, she has successfully bridged the gap between creative design and industrial efficiency. This focus on structured operations allows the firm to deliver consistent, high-quality results while scaling sustainably. Her dedication to customer-centric growth ensures that as Deeraj Interiors expands, the core promise of quality and professional management remains uncompromised.
                  </p>
                </div>
              </article>
              <article className="ab2-panel" role="tabpanel" id="lp-2" aria-labelledby="lt-2" tabIndex="0" hidden>
                <div className="ab2-photo ph-empty">
                  <span className="tag">Photo needed</span>
                </div>
                <div className="ab2-ptext">
                  <span className="role">Director – Operations | Sales | Execution</span>
                  <h3>Mr. Sunder</h3>
                  <p>
                    Mr. Sunder serves as the operational backbone of the organization, seamlessly bridging the gap between market demand and technical execution. By overseeing the entire lifecycle of a project—from the initial sales strategy to the final quality audit—he ensures that the company’s promise of excellence is realized in every square foot produced. His unique dual-focus on sales growth and factory production allows for a highly responsive manufacturing process that adapts to client needs without ever compromising on industrial precision or project timelines.
                  </p>
                </div>
              </article>
              {SHOW_CEO && (
              <article className="ab2-panel" role="tabpanel" id="lp-3" aria-labelledby="lt-3" tabIndex="0" hidden>
                <div className="ab2-photo">
                  <img src={img('about.7', '/img/team-seshagiri.jpg')} alt="Mr. Seshagiri Raju, Co-Founder of Deeraj Interiors" />
                </div>
                <div className="ab2-ptext">
                  {/* <span className="role">{"CEO & Co-Founder"}</span> */}
                  <span className="role">Co-Founder</span>
                  <h3>Mr. Seshagiri Raju</h3>
                  <p>
                    Mr. Seshagiri Raju plays a pivotal role in the organizational evolution of the company. His contributions span the critical pillars of strategic planning and sales development, creating a roadmap for sustainable business growth. He works at the intersection of market analysis and business development, ensuring that every expansion effort is backed by data and strategic logic. His leadership in sales development has been instrumental in broadening the brand’s reach and establishing a strong, resilient market presence.
                  </p>
                </div>
              </article>
              )}
            </div>
          </div>
        </div>
      </section>
      {/* Our services (moved here from the Services page) */}
      <section className="section band ab-svc" id="about-services">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="eyebrow">Our services</p>
              <h2 className="h2">{'Homes, offices and '}<span className="hl">everything in between</span></h2>
              <p className="lead">Office and commercial interiors, turnkey projects and renovations — planned, manufactured and delivered by one team.</p>
            </div>
            <Link className="btn btn-primary" to="/contact">Request for a quote</Link>
          </div>
          <nav className="sv-nav" aria-label="Our services">
            <Link to="/about#services-office"><span>01</span><b>{'Office & Commercial'}</b></Link>
            <Link to="/about#services-process"><span>02</span><b>Our Process</b></Link>
            <Link to="/about#services-turnkey"><span>03</span><b>Turnkey Projects</b></Link>
            <Link to="/about#services-renovation"><span>04</span><b>{'Renovation & Re-modelling'}</b></Link>
          </nav>
        </div>
      </section>
      <OfficeSection />
      <ProcessSection />
      <TurnkeySection />
      <RenovationSection />
      <section className="section" style={{ paddingTop: "0" }}>
        <div className="wrap">
          <div className="cta ab2-cta">
            <div>
              <h2>Looking for Interior Designers in Hyderabad?</h2>
              <p>Join the 250+ homeowners and developers choosing structured execution.</p>
            </div>
            <div className="actions">
              <Link className="btn btn-primary" to="/contact">Inquire About Your Project</Link>
              <a className="btn btn-wa" href={wa()}>Chat on WhatsApp</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
