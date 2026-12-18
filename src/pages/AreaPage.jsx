import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AREAS, AREA_LINKS } from '../lib/areas.js';
import { setJsonLd } from '../lib/seo.jsx';
import { useSite } from '../lib/site.jsx';

// Local search pages (Dec 2026), e.g. /interior-designers-kompally. Text lives in lib/areas.js;
// title and description come from lib/seo.jsx like every other page.
const consult = () => window.dispatchEvent(new Event('di:consult'));
const WORK = [
  ['/img/kitchen-1.jpg', 'Modular kitchen'], ['/img/bedroom-3.jpg', 'Master bedroom'],
  ['/img/living-2.jpg', 'Living room'], ['/img/wardrobe-2.jpg', 'Wardrobe']
];
const SERVICES = [
  ['Modular kitchens', 'L-shaped, parallel, U-shaped and island kitchens.', '/modular-kitchens-hyderabad'],
  ['Wardrobes', 'Sliding, hinged and walk-in, made to measure.', '/wardrobes-hyderabad'],
  ['Full home interiors', 'Every room designed and delivered by one team.', '/services#services-turnkey'],
  ['Offices & commercial', 'Offices, clinics, schools, showrooms and more.', '/commercial-projects']
];

export default function AreaPage() {
  const { pathname } = useLocation();
  const slug = pathname.replace(/^\/+|\/+$/g, '');
  const a = AREAS[slug];
  const { wa } = useSite();

  useEffect(() => {
    if (!a) return undefined;
    setJsonLd('ld-faq', {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: a.faq.map(([q, ans]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: ans } }))
    });
    return () => setJsonLd('ld-faq', null);
  }, [a]);

  if (!a) return null;
  const main = a.centres[0];
  return (
    <div className="page ar" data-page="area">
      <section className="ar-hero">
        <div className="wrap ar-hero-in">
          <div className="ar-hero-tx">
            <nav className="ar-crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><span>{a.h1}</span></nav>
            <h1 className="h1">{a.h1}</h1>
            <p className="lead">{a.lead}</p>
            <div className="ar-cta">
              <button type="button" className="btn btn-primary" onClick={consult}>Book a free consultation</button>
              <a className="btn btn-outline" href={`tel:${main.phone.replace(/\s/g, '')}`}>Call {main.phone}</a>
            </div>
            <ul className="ar-facts">
              <li><b>250+</b>projects delivered</li>
              <li><b>15,000 sq.ft</b>own factory</li>
              <li><b>45 days</b>typical handover</li>
              <li><b>25 years</b>warranty</li>
            </ul>
          </div>
          <div className="ar-hero-ph"><img src={a.photo} alt={a.h1} width="900" height="1100" fetchpriority="high" /></div>
        </div>
      </section>

      <section className="section ar-sec">
        <div className="wrap">
          <h2 className="h2">What we make</h2>
          <div className="ar-services">
            {SERVICES.filter(([, , to]) => to !== pathname).map(([name, text, to]) => (
              <Link key={name} className="ar-svc" to={to}><b>{name}</b><span>{text}</span></Link>
            ))}
          </div>
          {a.link3d && <p className="ar-3d"><Link to={a.link3d}>Try these designs in our 3D studio</Link></p>}
        </div>
      </section>

      <section className="section band ar-sec">
        <div className="wrap ar-two">
          <div>
            <h2 className="h2">{a.areasTitle}</h2>
            <ul className="ar-chips">{a.areas.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <div className="ar-centres">
            {a.centres.map((c) => (
              <div className="ar-centre" key={c.name}>
                <h3>{c.name}</h3>
                <address>{c.address}</address>
                <div className="ar-centre-btns">
                  <a className="btn btn-outline btn-sm" href={`tel:${c.phone.replace(/\s/g, '')}`}>{c.phone}</a>
                  <a className="btn btn-outline btn-sm" href={c.map} target="_blank" rel="noreferrer">Get directions</a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section ar-sec">
        <div className="wrap">
          <div className="ar-head"><h2 className="h2">Our recent work</h2><Link to="/gallery">See the full gallery</Link></div>
          <div className="ar-work">
            {WORK.map(([src, cap]) => <figure key={src}><img src={src} alt={cap} loading="lazy" width="600" height="450" /><figcaption>{cap}</figcaption></figure>)}
          </div>
        </div>
      </section>

      <section className="section band ar-sec">
        <div className="wrap ar-faq-wrap">
          <h2 className="h2">Questions people ask us</h2>
          <div className="ar-faq">
            {a.faq.map(([q, ans], i) => (
              <details key={q} open={i === 0}><summary>{q}</summary><p>{ans}</p></details>
            ))}
          </div>
        </div>
      </section>

      <section className="section ar-sec ar-end">
        <div className="wrap ar-end-in">
          <div>
            <h2 className="h2">Get a free 3D design of your home</h2>
            <p className="lead">Tell us about your home and we will call you back to plan a visit.</p>
          </div>
          <div className="ar-cta">
            <button type="button" className="btn btn-primary" onClick={consult}>Book a free consultation</button>
            <a className="btn btn-outline" href={wa(`Hi, I found you on "${a.h1}" and would like a free 3D design.`)} target="_blank" rel="noreferrer">WhatsApp us</a>
          </div>
        </div>
        <nav className="wrap ar-more" aria-label="More pages">
          {AREA_LINKS.filter(([to]) => to !== pathname).map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}
        </nav>
      </section>
    </div>
  );
}
