import { Link } from 'react-router-dom';
import { useSite } from '../lib/site.jsx';
import usePage from '../lib/usePage.js';
import { HeroForm } from '../components/Forms.jsx';
import HeroShowcase from '../components/HeroShowcase.jsx';
import HeroV2 from '../components/HeroV2.jsx';
import { HeroShopStrip } from '../components/HeroShop.jsx';
import { OfferBar, OfferPopup, OfferBanner } from '../components/FestivalOffer.jsx';
import { useLocation } from 'react-router-dom';
import { HomeStore, HomeFranchiseScan } from '../components/HomeSections.jsx'; // HomeExplore, HomeFranchise are hidden on request
import Testimonials from '../components/Testimonials.jsx';

// Home page. Content and layout come from the Deeraj Interiors design; 3D stages and
// animations are attached by usePage() after the page renders.
// "Suchitra-Kompally Experience Center" → ["Suchitra-Kompally", "Experience Center"]
const splitLoc = (name) => {
  const m = /^(.*?)\s+((?:Modular\s+)?Factory|Experience\s+Cent(?:er|re)|Showroom|Office)$/i.exec(String(name || '').trim());
  return m ? [m[1], m[2]] : [name, ''];
};

// Professional home layout (Nov 2026). Set to false to go back to the previous home page exactly.
const HOME_V2 = true;

// Top section: 'A'–'H' (components/HeroV2.jsx and HeroMore.jsx); '' = the previous full-screen slider.
// Preview: /?hero=A … /?hero=H, /?hero=old
const HERO_STYLE = 'H'; // Dec 2026: warm full-width photo (earlier tries: 'A'–'G'; '' = the previous full-screen slider)
// Online store products in the top section: 'rail' | 'card' | 'strip' ('' = none). Preview: /?shop=rail, /?shop=card, /?shop=strip
const HERO_SHOP = 'strip'; // chosen Dec 2026 (previous: '' = none)
// Lower "Finishing touches, ready to use" store section — hidden on request (duplicate of the shop strip). true = show again
const SHOW_HOME_STORE = false;
// Festival offer on the home page: 'bar' | 'popup' | 'banner' (can combine, e.g. 'bar,banner'); '' = none.
// Preview: /?offer=bar | popup | banner
const HOME_OFFER = 'popup'; // Dec 2026: Christmas poster popup (switch off in Admin → Text & contact → "Show the offer popup": no)

const Ic = ({ d }) => (
  <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
const REASONS = [
  [<><path d="M2 20V9l6 4V9l6 4V4h8v16z" /><path d="M6 17h2M11 17h2M16 17h2" /></>, 'Made in our own factory', 'Every module is cut, edge-banded and checked in our 15,000 sq.ft Medchal factory. Nothing is outsourced.'],
  [<><path d="M21 16V8l-9-5-9 5v8l9 5z" /><path d="m3.3 7 8.7 5 8.7-5M12 22V12" /></>, 'See your home in 3D first', 'You approve a free 3D design before work starts, so what you see is exactly what gets built.'],
  [<><path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></>, 'Itemised, transparent quotes', 'Every unit, material and finish is priced line by line. No hidden costs at handover.'],
  [<><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></>, '45-day handover, 25-year warranty', 'A fixed timeline from design approval to move-in, backed by a written 25-year warranty.']
];
const STEPS = [
  ['Day 1', 'Consultation', 'Meet our designer at an experience centre or at your home. We measure and understand your needs.'],
  ['Week 1', '3D design & quote', 'See your rooms in 3D, choose finishes and approve an itemised quote.'],
  ['Weeks 2–5', 'Manufacturing', 'Your modules are made in our Medchal factory and quality-checked before dispatch.'],
  ['By day 45', 'Installation & handover', 'Our team installs, cleans up and hands over your finished home.']
];

function WhyV2({ img }) {
  return (
    <section className="section hv-why">
      <div className="wrap hv-why-grid">
        <figure className="hv-why-ph">
          <img src={img('home.why', '/img/factory-floor.jpg')} alt="Deeraj Interiors modular factory in Medchal" loading="lazy" />
          <figcaption><b>15,000 sq.ft</b><span>our own modular factory in Medchal</span></figcaption>
        </figure>
        <div className="hv-why-txt">
          <p className="eyebrow">Why Deeraj</p>
          <h2 className="h2">Why homeowners choose us</h2>
          <p className="lead">We design, manufacture and install everything ourselves, so one team is responsible for your home from the first sketch to the final handover.</p>
          <ul className="hv-reasons">
            {REASONS.map(([d, t, x]) => (
              <li key={t}><span className="hv-ic"><Ic d={d} /></span><div><b>{t}</b><p>{x}</p></div></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function StepsV2() {
  return (
    <section className="section band hv-steps-sec">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <p className="eyebrow">How it works</p>
            <h2 className="h2">From first meeting to move-in in 45 days</h2>
          </div>
          <Link className="btn btn-outline" to="/about#services-process">See our full process</Link>
        </div>
        <ol className="hv-steps">
          {STEPS.map(([when, t, x], k) => (
            <li key={t}>
              <span className="hv-step-n">{k + 1}</span>
              <small>{when}</small>
              <b>{t}</b>
              <p>{x}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function CtaV2({ img, wa, t }) {
  const phone = t('phone') || '+91 90007 00930';
  return (
    <section className="section hv-cta-sec">
      <div className="wrap">
        <div className="hv-cta">
          <img src={img('home.cta', '/img/living-1.jpg')} alt="" loading="lazy" />
          <div className="hv-cta-in">
            <h2>Get a free 3D design for your home</h2>
            <p>Tell us about your space. A designer calls you back within one hour with ideas, a 3D plan and an itemised quote.</p>
            <div className="hv-cta-btns">
              <button type="button" className="btn btn-primary" onClick={() => window.dispatchEvent(new Event('di:consult'))}>Book free consultation</button>
              <a className="btn hv-btn-light" href={wa('Hi Deeraj Interiors, I would like a free 3D design for my home.')} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
              <a className="hv-cta-call" href={`tel:${phone.replace(/[^\d+]/g, '')}`}>or call {phone}</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const ref = usePage('home');
  const heroQ = new URLSearchParams(useLocation().search).get('hero');
  const offerQ = new URLSearchParams(useLocation().search).get('offer');
  const shopQ = new URLSearchParams(useLocation().search).get('shop');
  const heroShop = shopQ === 'none' ? '' : (['rail', 'card', 'strip'].includes(shopQ) ? shopQ : HERO_SHOP);
  const hero = heroQ === 'old' ? '' : (heroQ && ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].includes(heroQ.toUpperCase()) ? heroQ.toUpperCase() : HERO_STYLE);
  const { img, locations, hasLocations, wa, t } = useSite(); // photos from the database (Admin → Website → Page images)
  const offers = (offerQ !== null ? offerQ : (t('offer.show') === 'no' ? '' : HOME_OFFER)).split(',').map((x) => x.trim());
  return (
    <div ref={ref} className={'page' + (HOME_V2 ? ' home-v2' : '')} id="p-home" data-page="home">
      {offers.includes('bar') && <OfferBar />}
      {offers.includes('popup') && <OfferPopup force={offerQ === 'popup'} />}
      {hero ? <HeroV2 design={hero} shop={heroShop} /> : <HeroShowcase />}
      {heroShop === 'strip' && <HeroShopStrip />}
      {offers.includes('banner') && <OfferBanner />}
      <section className="hs-formwrap">
        <div className="wrap">
          <HeroForm layout="bar" />
        </div>
      </section>
      {HOME_V2 ? <WhyV2 img={img} /> : (
      <section className="section">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="eyebrow">Why Deeraj</p>
              <h2 className="h2">
                {"Why homeowners "}
                <span className="hl">choose us</span>
              </h2>
            </div>
          </div>
          <div className="row g-4 row-cols-1 row-cols-sm-2 row-cols-lg-4">
            <div className="col">
              <div className="card">
                <span className="ic">
                  <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 20V9l6 4V9l6 4V4h8v16z" />
                    <path d="M6 17h2M11 17h2M16 17h2" />
                  </svg>
                </span>
                <h3>Our own factory</h3>
                <p>Every module is cut, edge-banded and checked in our 15,000 sq.ft Medchal factory, not outsourced.</p>
              </div>
            </div>
            <div className="col">
              <div className="card">
                <span className="ic">
                  <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 16V8l-9-5-9 5v8l9 5z" />
                    <path d="m3.3 7 8.7 5 8.7-5M12 22V12" />
                  </svg>
                </span>
                <h3>See it in 3D first</h3>
                <p>A free 3D design of your home, so what you approve is exactly what gets built.</p>
              </div>
            </div>
            <div className="col">
              <div className="card">
                <span className="ic">
                  <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                  </svg>
                </span>
                <h3>Transparent pricing</h3>
                <p>Itemised quotes for every unit, material and finish. No hidden costs.</p>
              </div>
            </div>
            <div className="col">
              <div className="card">
                <span className="ic">
                  <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                </span>
                <h3>45 days · 25-year warranty</h3>
                <p>Clear timelines from approval to handover, backed by a 25-year warranty.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      )}
      {/* hidden on request: <HomeExplore /> */}
      {SHOW_HOME_STORE && <HomeStore />}{/* hidden: same products as the "Shop our online store" strip at the top */}
      <section className="section band">
        <div className="wrap">
          <div className="sec-head">
            <div>
              {/* hidden on request: <p className="eyebrow">What we design</p> */}
              <h2 className="h2">
                {"Explore every design "}
                <span className="hl">in 3D</span>
              </h2>
            </div>
            {/* hidden on request: <Link className="btn btn-outline" to="/services">All services</Link> */}
          </div>
          <div className="row g-4 row-cols-1 row-cols-sm-2 row-cols-lg-4">
            <div className="col">
              <Link className="pcard" to="/3d-design#gallery-kitchens">
                <div className="ph">
                  <img src={img('home.1', '/img/kitchen-2.jpg')} alt="Modular kitchen with breakfast counter" loading="lazy" />
                </div>
                <div className="body">
                  <h3>Modular kitchens</h3>
                  <p>L, U, parallel, straight and island layouts.</p>
                  <span className="more">View in 3D →</span>
                </div>
              </Link>
            </div>
            <div className="col">
              <Link className="pcard" to="/3d-design#gallery-wardrobes">
                <div className="ph">
                  <img src={img('home.2', '/img/wardrobe-1.jpg')} alt="Floor-to-ceiling wardrobe" loading="lazy" />
                </div>
                <div className="body">
                  <h3>Wardrobes</h3>
                  <p>Sliding, hinged with loft and walk-in.</p>
                  <span className="more">View in 3D →</span>
                </div>
              </Link>
            </div>
            <div className="col">
              <Link className="pcard" to="/3d-design#gallery-bedrooms">
                <div className="ph">
                  <img src={img('home.3', '/img/bedroom-3.jpg')} alt="Bedroom with upholstered headboard" loading="lazy" />
                </div>
                <div className="body">
                  <h3>Bedrooms</h3>
                  <p>Master, kids and guest bedrooms.</p>
                  <span className="more">View in 3D →</span>
                </div>
              </Link>
            </div>
            <div className="col">
              <Link className="pcard" to="/3d-design#gallery-tvunits">
                <div className="ph">
                  <img src={img('home.4', '/img/living-2.jpg')} alt="Marble-finish TV wall" loading="lazy" />
                </div>
                <div className="body">
                  <h3>{"Living & TV units"}</h3>
                  <p>Feature walls, consoles and display units.</p>
                  <span className="more">View in 3D →</span>
                </div>
              </Link>
            </div>
          </div>
          <div className="h-more">
            <Link to="/commercial-projects#services-office">
              <b>{"Offices & commercial"}</b>
              <span>Workspaces, clinics, colleges, showrooms</span>
            </Link>
            <Link to="/about#services-turnkey">
              <b>Turnkey projects</b>
              <span>Concept to handover, one team</span>
            </Link>
            <Link to="/about#services-renovation">
              <b>Renovation</b>
              <span>Transform without moving</span>
            </Link>
          </div>
        </div>
      </section>
      <section className="section walnut">
        <div className="wrap">
          <div className="row g-4 g-lg-5 align-items-center split-row">
            <div className="col-lg-6 split-col">
              <div>
                <p className="eyebrow">3D design studio</p>
                <h2 className="h2">
                  {"Walk through your design "}
                  <span className="hl">before we build it</span>
                </h2>
                <p className="lead">
                  Rotate 16 ready designs, watch wardrobe doors open, and try shutters, countertops and handles. Then send your exact choice to our designers.
                </p>
                <ul className="h-cats">
                  <li>
                    <Link to="/3d-design#gallery-kitchens">
                      <b>Kitchens</b>
                      <span>5 layouts</span>
                    </Link>
                  </li>
                  <li>
                    <Link to="/3d-design#gallery-bedrooms">
                      <b>Bedrooms</b>
                      <span>3 designs</span>
                    </Link>
                  </li>
                  <li>
                    <Link to="/3d-design#gallery-wardrobes">
                      <b>Wardrobes</b>
                      <span>3 styles</span>
                    </Link>
                  </li>
                  <li>
                    <Link to="/3d-design#gallery-tvunits">
                      <b>TV units</b>
                      <span>5 types</span>
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
            <div className="col-lg-6 split-col">
              <div className="stage" id="st-home" style={{ minHeight: "500px" }}>
                <div className="s-load">Loading 3D living room…</div>
                <div className="s-hint">
                  <span className="live" />
                  Live 3D · drag to look around
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="eyebrow">Recent work</p>
              <h2 className="h2">
                {"Real homes, "}
                <span className="hl">real families</span>
              </h2>
              <p className="lead">Every photo is a home we designed and built.</p>
            </div>
            <Link className="btn btn-outline" to="/gallery#gallery-photos">View gallery</Link>
          </div>
          <div className="h-mosaic">
            <div className="ph big">
              <img src={img('home.5', '/img/bedroom-1.jpg')} alt="Master bedroom with glass wardrobe" loading="lazy" />
              <span className="cap">Master bedroom</span>
            </div>
            <div className="ph">
              <img src={img('home.6', '/img/kitchen-1.jpg')} alt="White L-shaped kitchen" loading="lazy" />
              <span className="cap">L-shaped kitchen</span>
            </div>
            <div className="ph">
              <img src={img('home.7', '/img/living-1.jpg')} alt="TV unit with display cabinet" loading="lazy" />
              <span className="cap">{"TV & display unit"}</span>
            </div>
            <div className="ph">
              <img src={img('home.8', '/img/wardrobe-2.jpg')} alt="Sliding wardrobe with study" loading="lazy" />
              <span className="cap">{"Wardrobe & study"}</span>
            </div>
            <div className="ph">
              <img src={img('home.9', '/img/bedroom-4.jpg')} alt="Bedroom with window seat" loading="lazy" />
              <span className="cap">Kids bedroom</span>
            </div>
          </div>
        </div>
      </section>
      {HOME_V2 ? <StepsV2 /> : (
      <section className="section band">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="eyebrow">How it works</p>
              <h2 className="h2">
                {"From first meeting to "}
                <span className="hl">move-in</span>
              </h2>
            </div>
            <Link className="btn btn-outline" to="/about#services-process">Our process</Link>
          </div>
          <ol className="h-steps">
            <li>
              <span>1</span>
              <b>Consultation</b>
              <p>Meet us at an experience centre or at home.</p>
            </li>
            <li>
              <span>2</span>
              <b>3D design</b>
              <p>Approve your design and itemised quote.</p>
            </li>
            <li>
              <span>3</span>
              <b>Manufacturing</b>
              <p>Built in our Medchal factory with quality checks.</p>
            </li>
            <li>
              <span>4</span>
              <b>Installation</b>
              <p>Installed and handed over in 45 days.</p>
            </li>
          </ol>
        </div>
      </section>
      )}
      <section className="section">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="eyebrow">Client stories</p>
              <h2 className="h2">
                {"Loved by families "}
                <span className="hl">across Hyderabad</span>
              </h2>
              <p className="lead">Real experiences from homeowners who trusted Deeraj Interiors.</p>
            </div>
            <Link className="btn btn-outline" to="/gallery#gallery-clients">Meet our clients</Link>
          </div>
          <Testimonials />
        </div>
      </section>
      {/* hidden on request: <HomeFranchise /> */}
      <HomeFranchiseScan />{/* franchise short info + QR code */}
      {HOME_V2 && <CtaV2 img={img} wa={wa} t={t} />}
      <section className="section" style={{ paddingTop: "0" }}>
        <div className="wrap">
          <div className="h-visit">
            <div className="h-visit-head">
              <p className="eyebrow">Visit us</p>
              <h2 className="h2">See and touch every finish</h2>
              <Link className="btn btn-primary" to="/contact">Book a visit</Link>
            </div>
            <div className="h-locs">
              {/* from Admin → Website → Text & contact (locations) when set there */}
              {(hasLocations ? locations : [
                { name: 'Suchitra-Kompally Experience Center', address: 'Plot 119, Suchitra Circle, Pet Basheerabad', phone: '+91 90007 00930' },
                { name: 'Nanakramguda-Hitech City Experience Center', address: 'Pavani Encore, adj. to Nanakramguda Tollgate', phone: '+91 90143 00930' },
                { name: 'Medchal Modular Factory', address: 'Pudur, 5 min from ORR Exit No. 06', phone: '+91 90007 00910' }
              ]).map((l) => (
                <div key={l.name}>
                  {/* area name on top, "Experience Center" / "Modular Factory" under it */}
                  <b>{splitLoc(l.name)[0]}</b>
                  <em className="h-loc-type">{splitLoc(l.name)[1]}</em>
                  <span>{l.address}</span>
                  <span className="phone">{l.phone}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
