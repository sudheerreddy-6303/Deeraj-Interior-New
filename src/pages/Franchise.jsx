import { useEffect, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useSite } from '../lib/site.jsx';
import { QRCodeSVG } from 'qrcode.react';
import { FranchiseForm } from '../components/Forms.jsx';

// Franchise page (/franchise). Content from the Deeraj Interiors franchise brochure.
// Photos can be changed in Admin → Website → Page images ("Franchise page").

const Svg = ({ children, s = 30 }) => (
  <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);
const I = {
  sofa: <><path d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3" /><path d="M2 13a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v4H2z" /><path d="M5 17v2M19 17v2" /></>,
  chair: <><path d="M7 3h10v8H7z" /><path d="M6 11h12v3H6zM7 14l-1 7M17 14l1 7" /></>,
  lamp: <><path d="M12 2v6" /><path d="M5 15a7 7 0 0 1 14 0z" /><path d="M10 18a2 2 0 0 0 4 0" /></>,
  curtain: <><path d="M3 3h18M5 3v18M19 3v18" /><path d="M5 3c0 6 4 9 4 18M19 3c0 6-4 9-4 18" /></>,
  house: <><path d="M3 11 12 3l9 8" /><path d="M5 10v11h14V10" /><path d="M10 21v-6h4v6" /></>,
  kitchen: <><rect x="3" y="11" width="18" height="10" rx="1" /><path d="M3 15h18M9 11v10M15 11v10" /><path d="M8 7h8l2 4H6z" /></>,
  cart: <><rect x="2" y="4" width="20" height="13" rx="2" /><path d="M8 21h8M12 17v4" /><path d="M7 8h1.5l1.3 5h5.4l1.3-3.5H9" /></>,
  factory: <><path d="M2 21V10l6 4V10l6 4V6h6v15z" /><path d="M6 17h2M11 17h2M16 17h2" /></>,
  layers: <><path d="m12 3 9 5-9 5-9-5z" /><path d="m3 13 9 5 9-5" /></>,
  megaphone: <><path d="M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1z" /><path d="M17 9a4 4 0 0 1 0 6M20 7a7 7 0 0 1 0 10" /></>,
  award: <><circle cx="12" cy="9" r="6" /><path d="m9 14-2 7 5-3 5 3-2-7" /><path d="m12 6 .9 1.8 2 .3-1.4 1.4.3 2L12 10.6l-1.8.9.3-2-1.4-1.4 2-.3z" /></>,
  money: <><path d="M9 3h6l-1.5 3h-3z" /><path d="M6 21h12a2 2 0 0 0 2-2c0-6-4-11-8-13-4 2-8 7-8 13a2 2 0 0 0 2 2z" /><path d="M10 11h4M10 13.5h4M12 11c1.5 0 1.5 2.5 0 2.5L10.5 17" /></>,
  store: <><path d="M3 9 5 4h14l2 5" /><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" /><path d="M5 12v9h14v-9" /><path d="M9 21v-5h6v5" /></>,
  people: <><circle cx="9" cy="8" r="3" /><path d="M3 20a6 6 0 0 1 12 0" /><circle cx="17" cy="9" r="2.5" /><path d="M16 14a5 5 0 0 1 6 5" /></>,
  pin: <><path d="M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z" /><circle cx="12" cy="9" r="2.5" /></>,
  form: <><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><path d="M14 3v6h6M8 13h8M8 17h5" /></>
};

const PILLARS = [['sofa', 'Interiors'], ['chair', 'Furniture'], ['lamp', 'Home Décor'], ['curtain', 'Furnishings']];
const OPPORTUNITIES = [
  ['house', 'Interior Design & Execution', 'Residential & commercial spaces.', 'franchise.op1', '/img/franchise-lounge-hd.jpg'],
  ['kitchen', 'Customized Modular Solutions', 'Kitchens, wardrobes & TV units.', 'franchise.op2', '/img/franchise-kitchen-hd.jpg'],
  ['sofa', 'Customized Furniture', 'Sofas, beds & seating.', 'franchise.op3', '/img/franchise-sofa-hd.jpg'],
  ['curtain', 'Home Décor & Furnishings', 'Curtains, carpets & accessories.', 'franchise.op4', '/img/franchise-decor-hd.jpg'],
  ['cart', 'Online Sales', 'Sell through our online platform.', 'franchise.op5', '/img/franchise-online-hd.jpg']
];
const SUPPORT = [['factory', 'Own Modular Manufacturing Factory'], ['layers', 'Customized Product Supply'], ['megaphone', 'Social Media Marketing Support'], ['award', 'National Branding & Visibility']];
const CITIES = ['Hyderabad', 'Amaravati', 'Vizag', 'Warangal', 'Khammam'];

// 'posters' = the page shows the 5 franchise posters one after another, then the QR code and form.
// 'sections' = the earlier page built from the poster content (kept in the code, not shown).
const LAYOUT = 'sections';
const POSTERS = [
  ['franchise.poster1', '/img/franchise-poster-1.jpg', 'Partner with Deeraj Interiors – Franchise & Business Opportunities. Start your entrepreneurial journey with a one-stop destination for interiors, furniture, home décor and furnishings. Build your business. Grow with us.'],
  ['franchise.poster2', '/img/franchise-poster-2.jpg', '5 Business Opportunities – One business, multiple revenue streams: Interior design & execution (residential & commercial spaces), customized modular solutions (kitchens, wardrobes & TV units), customized furniture (sofas, beds & seating), home décor & furnishings (curtains, carpets & accessories), online sales (sell through our online platform).'],
  ['franchise.poster3', '/img/franchise-poster-3.jpg', 'We support your business growth: own modular manufacturing factory, customized product supply, social media marketing support, national branding & visibility. Approx. investment ₹30 Lakh. Suggested store size 1,000–2,500 sq.ft. Who can partner with us? Aspiring entrepreneurs with networking abilities, customer relationship skills and a passion for business.'],
  ['franchise.poster4', '/img/franchise-poster-4.jpg', 'Expand with us – Partnership opportunities in Hyderabad, Amaravati, Vizag, Warangal, Khammam and Tier 2 cities across Andhra Pradesh & Telangana. Ready to start your business? Complete our Franchise Interest Form and our team will connect with you. Investment varies by location and store format. Earnings depend on business performance.', true],
  ['franchise.poster5', '/img/franchise-poster-5.jpg', 'Franchise & Business Partnership Interest Form – take the first step towards your business journey. Share your full name, mobile / WhatsApp number, preferred city and locality, investment budget, current occupation, showroom availability and when you would like to start.', true]
];

export default function Franchise() {
  const { img, wa, t, file } = useSite();
  const formUrl = t('franchise.formUrl'); // Google Form link (Admin → Website → Text & contact); the QR code is drawn from it
  // title set by lib/seo.jsx; previous: useEffect(() => { document.title = 'Franchise & Business Opportunities | Deeraj Interiors'; }, []);
  const toForm = (e) => { e.preventDefault(); e.stopPropagation(); setBig(null); document.getElementById('franchise-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const [big, setBig] = useState(null); // poster shown large (index) or null

  // Website interest form (not shown at the moment: the scanner below is used instead)
  // eslint-disable-next-line no-unused-vars
  const formSection = (
      <section className="section walnut fr-form-sec" id="franchise-form">
        <div className="wrap">
          <div className="fr-form-grid">
            <div className="fr-form-intro">
              <h2 className="fr-h2">Franchise &amp; Business Partnership <span>Interest Form</span></h2>
              <p className="fr-lead">Take the first step towards your business journey!</p>
              {formUrl && (
                <div className="fr-qr">
                  <div className="fr-qr-code">
                    <QRCodeSVG value={formUrl} size={168} level="M" includeMargin={false} fgColor="#0f1822"
                      imageSettings={{ src: file('/logo-mark.png'), height: 34, width: 34, excavate: true }} />
                  </div>
                  <div>
                    <b>Scan here</b>
                    <p>Scan with your phone camera to open our Franchise Interest Form.</p>
                    <a className="btn btn-light btn-sm" href={formUrl} target="_blank" rel="noreferrer">Open the form ↗</a>
                  </div>
                </div>
              )}
              <img src={img('franchise.lobby', '/img/franchise-lobby-hd.jpg')} alt="Deeraj Interiors experience centre reception" loading="lazy" />
              <p className="fr-note">Investment varies by location and store format. Earnings depend on business performance.</p>
            </div>
            <div className="fr-form-card">
              <h3 className="fr-share">Share your details</h3>
              <FranchiseForm />
            </div>
          </div>
        </div>
      </section>
  );

  // "Scan here" section with the QR code to the Google Form (used at the end of both layouts)
  const scanSection = (
        <section className="section walnut fr-scan-sec" id="franchise-form">
          <div className="wrap">
            <div className="fr-scan">
              <div className="fr-scan-txt">
                <h2 className="fr-h2">Franchise &amp; Business Partnership <span>Interest Form</span></h2>
                <p className="fr-lead">Take the first step towards your business journey! Scan the code with your phone camera and share your details. Our team will connect with you.</p>
                {formUrl && <a className="btn btn-primary fr-scan-btn" href={formUrl} target="_blank" rel="noreferrer">Open the interest form ↗</a>}
                <p className="fr-note">Investment varies by location and store format. Earnings depend on business performance.</p>
              </div>
              {formUrl && (
                <div className="fr-scan-card">
                  <img className="fr-scan-logo" src={file('/logo.png')} alt="Deeraj Interiors" />
                  <b>Scan here</b>
                  <div className="fr-scan-code">
                    <span className="c tl" /><span className="c tr" /><span className="c bl" /><span className="c br" />
                    <QRCodeSVG value={formUrl} size={260} level="M" includeMargin={false} fgColor="#0f1822"
                      imageSettings={{ src: file('/logo-mark.png'), height: 48, width: 48, excavate: true }} />
                  </div>
                  <small>Franchise Interest Form</small>
                </div>
              )}
            </div>
          </div>
        </section>
  );

  if (LAYOUT === 'posters') {
    return (
      <div className="page fr" id="p-franchise">
        <section className="fr-posters-sec">
          <div className="wrap fr-posters-wrap">
            <span className="crumbs"><Link to="/">Home</Link>{' / Franchise'}</span>
            <h1 className="visually-hidden">Franchise &amp; Business Opportunities – Partner with Deeraj Interiors</h1>
            <div className="fr-posters">
              {POSTERS.map(([slot, def, alt, toFormLink], i) => (
                <div key={slot} className="fr-poster is-link">
                  <button type="button" className="fr-poster-open" onClick={() => setBig(i)} aria-label={`View poster ${i + 1} large`}>
                    <img src={img(slot, def)} alt={alt} width="1122" height="1402" loading={i < 3 ? 'eager' : 'lazy'} />
                    <span className="fr-poster-zoom" aria-hidden="true">⤢ View large</span>
                  </button>
                  {toFormLink && <a className="fr-poster-cta" href="#franchise-form" onClick={toForm}>Scan to apply ↓</a>}
                </div>
              ))}
            </div>
            <Modal show={big != null} onHide={() => setBig(null)} centered size="xl" className="fr-lightbox" aria-label="Franchise poster">
              {big != null && (
                <div className="fr-lb">
                  <button type="button" className="fr-lb-close" onClick={() => setBig(null)} aria-label="Close">×</button>
                  <img src={img(POSTERS[big][0], POSTERS[big][1])} alt={POSTERS[big][2]} />
                  <button type="button" className="fr-lb-nav prev" onClick={() => setBig((big + POSTERS.length - 1) % POSTERS.length)} aria-label="Previous poster">‹</button>
                  <button type="button" className="fr-lb-nav next" onClick={() => setBig((big + 1) % POSTERS.length)} aria-label="Next poster">›</button>
                  <span className="fr-lb-count">{big + 1} / {POSTERS.length}</span>
                </div>
              )}
            </Modal>
          </div>
        </section>
        {scanSection}
      </div>
    );
  }

  return (
    <div className="page fr" id="p-franchise">
      {/* 1. Partner with Deeraj Interiors */}
      <section className="fr-hero">
        <div className="wrap">
          <div className="fr-hero-grid">
            <div className="fr-hero-txt">
              <span className="crumbs"><Link to="/">Home</Link>{' / Franchise'}</span>
              <h1 className="fr-h1">Partner with <span>Deeraj Interiors</span></h1>
              <p className="fr-ribbon">Franchise &amp; Business Opportunities</p>
              <p className="fr-lead">Start your entrepreneurial <b>journey</b> with a one-stop destination for:</p>
              <ul className="fr-pillars">
                {PILLARS.map(([ic, t]) => <li key={t}><span><Svg s={30}>{I[ic]}</Svg></span>{t}</li>)}
              </ul>
              <div className="fr-cta">
                <a className="btn btn-primary" href="#franchise-form" onClick={toForm}>Request partnership details →</a>
                <a className="btn btn-outline" href={wa('Hi, I am interested in a Deeraj Interiors franchise.')}>WhatsApp us</a>
              </div>
            </div>
            <div className="fr-hero-img">
              <img src={img('franchise.hero', '/img/franchise-living-hd.jpg')} alt="Living room designed by Deeraj Interiors" />
              <p className="fr-tagline"><span>Build Your Business.</span><b>Grow With Us.</b></p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 5 business opportunities */}
      <section className="section fr-ops">
        <div className="wrap">
          <div className="fr-ops-head">
            <span className="fr-big5" aria-hidden="true">5</span>
            <div>
              <h2 className="fr-h2"><span className="visually-hidden">5 </span>Business <span>Opportunities</span></h2>
              <p className="fr-ribbon">One Business. <b>Multiple Revenue Streams.</b></p>
            </div>
          </div>
          <div className="fr-ops-list">
            {OPPORTUNITIES.map(([ic, t, d, slot, def], i) => (
              <article className={'fr-op' + (i % 2 ? ' is-alt' : '')} key={t}>
                <span className="fr-op-ic"><Svg s={40}>{I[ic]}</Svg></span>
                <div className="fr-op-txt"><h3>{t}</h3><p>{d}</p></div>
                <img src={img(slot, def)} alt={t} loading="lazy" />
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. We support your business growth + investment */}
      <section className="section fr-support">
        <div className="wrap">
          <div className="fr-sup-grid">
            <div>
              <h2 className="fr-h2">We support your <span>business growth</span></h2>
              <ul className="fr-sup">
                {SUPPORT.map(([ic, t]) => <li key={t}><span><Svg s={34}>{I[ic]}</Svg></span>{t}</li>)}
              </ul>
            </div>
            <div className="fr-sup-img"><img src={img('franchise.factory', '/img/franchise-factory-hd.jpg')} alt="Deeraj Interiors modular manufacturing factory" loading="lazy" /></div>
          </div>
          <div className="fr-invest">
            <div className="fr-inv a"><Svg s={54}>{I.money}</Svg><div><small>Approx. Investment</small><b>₹30 Lakh</b></div></div>
            <div className="fr-inv b"><Svg s={54}>{I.store}</Svg><div><small>Suggested Store Size</small><b>1,000 – 2,500</b><em>Sq. Ft.</em></div></div>
          </div>
          <p className="fr-note">Investment varies by location and store format. Earnings depend on business performance.</p>
        </div>
      </section>

      {/* 4. Who can partner with us */}
      <section className="section band fr-who">
        <div className="wrap">
          <div className="fr-who-grid">
            <div className="fr-who-img"><img src={img('franchise.showroom', '/img/franchise-showroom-hd.jpg')} alt="Deeraj Interiors franchise showroom" loading="lazy" /></div>
            <div>
              <h2 className="fr-h2 fr-who-h"><Svg s={52}>{I.people}</Svg><span>Who can <span>partner with us?</span></span></h2>
              <p className="fr-lead">Aspiring entrepreneurs with:</p>
              <ul className="fr-checks">
                <li>Networking abilities.</li>
                <li>Customer relationship skills.</li>
                <li>A passion for business.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Expand with us */}
      <section className="section fr-expand">
        <div className="wrap">
          <div className="fr-exp-grid">
            <div>
              <h2 className="fr-h2">Expand <span>with us</span></h2>
              <p className="fr-ribbon">Partnership Opportunities</p>
              <div className="fr-cities">
                <span className="fr-pin"><Svg s={44}>{I.pin}</Svg></span>
                <div>
                  <p className="fr-city-list">{CITIES.map((c, i) => <span key={c}>{i > 0 && <i aria-hidden="true">|</i>}{c}</span>)}</p>
                  <p className="mb-0">&amp; Tier 2 cities across Andhra Pradesh &amp; Telangana</p>
                </div>
              </div>
              <a className="fr-ready" href="#franchise-form" onClick={toForm}>
                <b>Ready to start your business?</b>
                <Svg s={40}>{I.form}</Svg>
                <span><b>Complete our Franchise Interest Form.</b> Our team will connect with you.</span>
              </a>
            </div>
            <div className="fr-exp-imgs">
              <img className="big" src={img('franchise.store', '/img/franchise-store-hd.jpg')} alt="Deeraj Interiors franchise store front" loading="lazy" />
              <img className="small" src={img('franchise.city', '/img/franchise-city-hd.jpg')} alt="City landmark" loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      {/* 6. Scan here (replaces the website interest form on request) */}
      {scanSection}
    </div>
  );
}
