import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useSite } from '../lib/site.jsx';
import { QRCodeSVG } from 'qrcode.react';
import { money, off, maxStock, ProductMedia } from '../store/storeUtils.jsx';

// Home page sections that point to every part of the website (one tile per menu item),
// a row of real products from the online store, and a franchise banner.
// Photos can be changed in Admin → Website → Page images ("Home page").

const TILES = [
  ['about', '/about', 'About Us', 'Our story, team and why families trust us', '/img/living-1.jpg'],
  ['services', '/about#about-services', 'Services', 'Kitchens, wardrobes, full homes & commercial', '/img/kitchen-1.jpg'],
  ['factory', '/factory', 'Modular Factory', '15,000 sq.ft in-house manufacturing', '/img/franchise-factory-hd.jpg'],
  ['projects', '/projects', 'Our Projects', 'Apartments, villas and homes we delivered', '/img/living-2.jpg'],
  ['gallery', '/gallery', 'Gallery', 'Real photos of Deeraj homes', '/img/bedroom-3.jpg'],
  ['3d', '/3d-design', '3D Design', 'Spin kitchens, bedrooms & wardrobes in 3D', '/img/kitchen-2.jpg'],
  ['franchise', '/franchise', 'Franchise', 'Start your own Deeraj Interiors business', '/img/franchise-store-hd.jpg'],
  ['store', '/store', 'Online Store', 'Décor, furniture & accessories delivered', '/img/franchise-sofa-hd.jpg'],
  ['contact', '/contact', 'Contact Us', 'Visit an experience centre or call us', '/img/franchise-lobby-hd.jpg']
];
export const HOME_TILE_SLOTS = TILES.map(([k, , t, , def]) => ['Home page', `home.tile.${k}`, `Explore tile – ${t}`, def]);

const Arrow = () => <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

// Short content for each part of the website: [text, three key points]
const ABOUT = {
  about: ['Deeraj Interiors designs, manufactures and installs interiors for homes, offices and institutions, with one team from first sketch to final handover.', ['Since 2021', '250+ projects', 'In-house designers']],
  services: ['Modular kitchens, wardrobes, TV units, complete home interiors, renovation and commercial spaces, designed and delivered end to end.', ['Modular kitchens', 'Wardrobes & TV units', 'Turnkey & commercial']],
  factory: ['Every cabinet is made in our own 15,000 sq.ft factory in Medchal with precision machines, so you get a consistent, premium finish.', ['15,000 sq.ft', 'Precision machines', 'Quality checked']],
  projects: ['Apartments, villas and independent homes we have completed, from My Home Tarkshaya in Kokapet to NCL Sindhu in Kompally.', ['Apartments', 'Independent homes', 'Kitchens']],
  gallery: ['Real photos of finished Deeraj homes: bedrooms, living rooms, kitchens and wardrobes, plus stories from our customers.', ['Bedrooms', 'Living rooms', 'Our customers']],
  '3d': ['Spin our designs in live 3D, try shutter, countertop and handle finishes, then send your choice to us for a quote.', ['5 kitchen layouts', '3 bedrooms', 'Wardrobes & TV units']],
  franchise: ['Start your own Deeraj Interiors business with factory-backed supply, marketing support and national branding.', ['~₹30 Lakh investment', '1,000–2,500 sq.ft store', '5 revenue streams']],
  // previous: 'Order online in a minute and pay on delivery.' / 'Pay on delivery' (cash on delivery is switched off)
  store: ['Wall art, mirrors, sculptures, tables and lighting for your home. Order online in a minute and pay securely.', ['Secure online payment', 'Spin pieces in 3D', 'Track your order']],
  contact: ['Visit our experience centres at Suchitra-Kompally and Nanakramguda or our factory in Medchal, or call and WhatsApp us anytime.', ['2 experience centres', 'Factory visits', 'WhatsApp support']]
};

/** One small card (photo, short text, key points) for every menu item. */
export function HomeExplore() {
  const { img } = useSite();
  return (
    <section className="section hx-explore">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <p className="eyebrow">Explore Deeraj Interiors</p>
            <h2 className="h2">{'Everything we do, '}<span className="hl">in one place</span></h2>
          </div>
        </div>
        <div className="hx-cards">
          {TILES.map(([k, to, title, , def]) => (
            <Link key={k} to={to} className="hx-card">
              <span className="hx-card-img"><img src={img(`home.tile.${k}`, def)} alt="" loading="lazy" /></span>
              <span className="hx-card-body">
                <b>{title}</b>
                <span className="hx-card-txt">{ABOUT[k][0]}</span>
                <span className="hx-card-pts">{ABOUT[k][1].map((x) => <i key={x}>{x}</i>)}</span>
                <span className="hx-card-go">Explore {title} <Arrow /></span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/** A few real products from the online store (featured first). Hidden if the store has none. */
export function HomeStore() {
  const [products, setProducts] = useState(null);
  const [cats, setCats] = useState([]);
  useEffect(() => {
    let alive = true;
    Promise.all([api('/products'), api('/categories')])
      .then(([p, c]) => { if (alive) { setProducts(p); setCats(c); } })
      .catch(() => { if (alive) setProducts([]); });
    return () => { alive = false; };
  }, []);
  const catName = useMemo(() => Object.fromEntries(cats.map((c) => [c.code, c.name])), [cats]);
  const list = useMemo(() => (products || [])
    .filter((p) => maxStock(p) > 0)
    .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 8), [products]);
  if (!products || !list.length) return null;

  return (
    <section className="section band hx-store">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <p className="eyebrow">Online store</p>
            <h2 className="h2">{'Finishing touches, '}<span className="hl">ready to use</span></h2>
            <p className="lead">Wall art, mirrors, sculptures, tables and lighting. Order online, pay securely.</p>{/* previous: Order online, pay on delivery. */}
          </div>
          <Link className="btn btn-outline" to="/store">Visit the store</Link>
        </div>
        <div className="hx-prods">
          {list.map((p) => {
            const o = off(p);
            return (
              <Link key={p.id} to={`/store/product/${p.id}`} className="hx-prod">
                <span className="hx-prod-img">
                  <ProductMedia p={p} catName={catName[p.cat]} />
                  {o > 0 && <em>{o}% off</em>}
                </span>
                <span className="hx-prod-txt">
                  <small>{catName[p.cat] || 'Decor'}</small>
                  <b>{p.name}</b>
                  <span className="hx-prod-price">{money(p.price)}{o > 0 && <s>{money(p.mrp)}</s>}</span>
                </span>
              </Link>
            );
          })}
        </div>
        <div className="hx-store-more"><Link className="btn btn-primary" to="/store">Shop all products →</Link></div>
      </div>
    </section>
  );
}

/** Franchise banner. */
export function HomeFranchise() {
  const { img } = useSite();
  return (
    <section className="section" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <Link to="/franchise" className="hx-fr">
          <img src={img('home.franchise', '/img/franchise-showroom-hd.jpg')} alt="" loading="lazy" />
          <span className="hx-fr-txt">
            <small>Franchise &amp; business opportunities</small>
            <b>Partner with <span>Deeraj Interiors</span></b>
            <span className="hx-fr-points">
              <i>₹30 Lakh approx. investment</i><i>1,000–2,500 sq.ft store</i><i>Factory-backed supply</i>
            </span>
            <span className="btn btn-primary">Explore the franchise →</span>
          </span>
        </Link>
      </div>
    </section>
  );
}

/** Franchise: short info + QR code to the franchise interest form (link in Admin → Text & contact). */
export function HomeFranchiseScan() {
  const { img, t, file } = useSite();
  const formUrl = t('franchise.formUrl');
  const points = [
    ['~₹30 Lakh', 'approx. investment'],
    ['1,000–2,500', 'sq.ft store'],
    ['5', 'revenue streams'],
    ['Factory-backed', 'supply & national branding']
  ];
  return (
    <section className="section hfr-sec" id="home-franchise">
      <div className="wrap">
        <div className="hfr">
          <div className="hfr-img">
            <img src={img('home.franchise', '/img/franchise-store-hd.jpg')} alt="Deeraj Interiors franchise store" loading="lazy" />
          </div>
          <div className="hfr-txt">
            <p className="eyebrow">Franchise opportunity</p>
            <h2 className="h2">Start your own Deeraj Interiors business</h2>
            <p className="lead">Open a Deeraj Interiors store in your city with our designs, factory supply from Medchal, training and marketing support.</p>
            <ul className="hfr-pts">
              {points.map(([b, s]) => <li key={s}><b>{b}</b><span>{s}</span></li>)}
            </ul>
            <div className="hfr-btns">
              <Link className="btn btn-primary" to="/franchise">Explore the franchise</Link>
              {formUrl && <a className="btn btn-outline" href={formUrl} target="_blank" rel="noopener noreferrer">Open interest form</a>}
            </div>
            <small className="hfr-note">Investment varies by location and store format.</small>
          </div>
          {formUrl && (
            <div className="hfr-qr">
              <b>Scan to apply</b>
              <div className="hfr-code">
                <QRCodeSVG value={formUrl} size={176} level="M" includeMargin={false} fgColor="#0f1822"
                  imageSettings={{ src: file('/logo-mark.png'), height: 34, width: 34, excavate: true }} />
              </div>
              <small>Franchise interest form</small>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
