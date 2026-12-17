import { useEffect, useRef, useState } from 'react';
import { useSite } from '../lib/site.jsx';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Offcanvas } from 'react-bootstrap';

// Main navigation. Desktop: links with hover menus. Phones and tablets: Bootstrap off-canvas menu.
export const NAV = [
  { page: 'home', to: '/', label: 'Home' },
  {
    page: 'about', to: '/about', label: 'About Us', menu: [
      ['/about#about-story', 'Our story'], ['/about#about-team', 'Our team'], ['/about#about-services', 'Our services'], ['/about#services-office', 'Office & commercial'],
      ['/about#services-process', 'Our process'], ['/about#services-turnkey', 'Turnkey projects'], ['/about#services-renovation', 'Renovation & re-modelling']
    ]
  },
  {
    page: 'commercial', to: '/commercial-projects', label: 'Commercial Projects', menu: [
      ['/commercial-projects#services-office', 'Office & commercial interiors'], ['/commercial-projects#services-office', 'Retail & showrooms'],
      ['/factory#factory-b2b', 'B2B partnership'], ['/contact', 'Get a quote']
    ]
  },
  {
    page: 'factory', to: '/factory', label: 'Modular Factory', menu: [
      ['/factory#factory-workflow', '9-stage process'], ['/factory#factory-projects', 'Our work'], ['/factory#factory-materials', 'Materials & finishes'],
      ['/factory#factory-studio', '3D kitchen studio', true], ['/factory#factory-b2b', 'B2B partnership'], ['/factory#factory-form', 'Request collaboration']
    ]
  },
  { page: 'projects', to: '/projects', label: 'Our Projects', menu: [['/projects', 'Our projects'], ['/gallery#gallery-clients', 'Our customers']] },
  {
    page: 'gallery', to: '/gallery', label: 'Gallery', menu: [['/gallery#gallery-photos', 'Project photos'], ['/gallery#gallery-clients', 'Our customers']]
  },
  {
    page: '3d', to: '/3d-design', label: '3D Design', menu: [
      ['/3d-design#gallery-kitchens', 'Kitchen designs', true], ['/3d-design#gallery-bedrooms', 'Bedroom designs', true],
      ['/3d-design#gallery-wardrobes', 'Wardrobe designs', true], ['/3d-design#gallery-tvunits', 'TV unit designs', true]
    ]
  },
  { page: 'partner', to: '/franchise', label: 'Franchise', menu: [['/partner#partner-franchise', 'Franchise'], ['/partner#partner-associate', 'Business associate']] },
  { page: 'store', to: '/store', label: 'Online Store' },
  { page: 'contact', to: '/contact', label: 'Contact Us' }
];

// Menu items that open no dropdown (desktop) and show no sub-links (mobile). Their MEGA entry is kept, unused.
const NO_DROPDOWN = new Set(['partner', 'commercial', 'about']); // menus kept in NAV, dropdown hidden
const megaOf = (n) => (NO_DROPDOWN.has(n.page) ? null : MEGA[n.page]);
const NAV_SHOWN = () => NAV.map((n) => (NO_DROPDOWN.has(n.page) ? { ...n, menu: null } : n));
// Dec 2026: no dropdown panels in the top menu bar for any item (true). false = previous (dropdowns except NO_DROPDOWN).
// The ☰ phone menu is not affected.
const NO_DROPDOWNS_DESKTOP = true;
const NAV_DESKTOP = () => (NO_DROPDOWNS_DESKTOP ? NAV.map((n) => ({ ...n, menu: null })) : NAV_SHOWN());
const megaDesktop = (n) => (NO_DROPDOWNS_DESKTOP ? null : megaOf(n));

// Desktop mega menus: a photo on the left and grouped links with icons.
const I = {
  home: <><path d="M3 10.5 12 3l9 7.5V21H3z" /><path d="M9 21v-6h6v6" /></>,
  modular: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 12h18M12 3v18" /></>,
  building: <><rect x="4" y="2" width="16" height="20" rx="1" /><path d="M9 6h.01M15 6h.01M9 10h.01M15 10h.01M9 14h.01M15 14h.01M10 22v-4h4v4" /></>,
  factory: <><path d="M2 20h20M4 20V9l5 3V9l5 3V6l6 4v10" /></>,
  handshake: <><path d="m11 17 2 2a1 1 0 1 0 3-3" /><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.9-3.9a2 2 0 0 0-2.8 0l-.9.9a1 1 0 1 1-3-3l2.8-2.8a5 5 0 0 1 6.2-.7l.5.3a2 2 0 0 0 1.2.3H22" /><path d="m2 11 5.5 5.5a1 1 0 1 0 3-3" /><path d="M2 6h2.6a2 2 0 0 0 1.2-.3l.5-.3A5 5 0 0 1 10 5" /></>,
  cube: <><path d="M21 16V8l-9-5-9 5v8l9 5z" /><path d="m3.3 7 8.7 5 8.7-5M12 22V12" /></>,
  image: <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-5-5L5 21" /></>,
  star: <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" />,
  pin: <><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z" /><circle cx="12" cy="10" r="2.5" /></>
};
export const MEGA = {
  services: {
    img: '/img/kitchen-1.jpg', caption: 'Homes, offices and everything in between', cta: ['/services', 'All services'],
    groups: [
      { icon: 'home', title: 'Home Interiors', links: [['/3d-design#gallery-tvunits', 'Living & TV Units'], ['/3d-design#gallery-bedrooms', 'Bedroom'], ['/about#services-turnkey', 'Turnkey Projects'], ['/about#services-renovation', 'Renovation']] },
      { icon: 'modular', title: 'Modular Solutions', links: [['/3d-design#gallery-kitchens', 'Modular Kitchen'], ['/3d-design#gallery-wardrobes', 'Wardrobes'], ['/3d-design#gallery-tvunits', 'TV Units'], ['/factory#factory-studio', '3D Kitchen Studio', true]] },
      { icon: 'building', title: 'Commercial Interiors', links: [['/commercial-projects#services-office', 'Office Interiors'], ['/commercial-projects#services-office', 'Retail & Showrooms'], ['/about#services-process', 'Our Process'], ['/factory#factory-b2b', 'B2B Partnership']] }
    ]
  },
  factory: {
    img: '/img/kitchen-2.jpg', caption: '15,000 sq.ft modular factory, Medchal', cta: ['/factory', 'Visit the factory page'],
    groups: [
      { icon: 'factory', title: 'Our Factory', links: [['/factory#factory-workflow', '9-Stage Process'], ['/factory#factory-projects', 'Our Work'], ['/factory#factory-materials', 'Materials & Finishes']] },
      { icon: 'handshake', title: 'Work With Us', links: [['/factory#factory-studio', '3D Kitchen Studio', true], ['/factory#factory-b2b', 'B2B Partnership'], ['/factory#factory-form', 'Request Collaboration']] }
    ]
  },
  projects: {
    img: '/img/living-2.jpg', caption: 'Completed homes across Hyderabad', cta: ['/projects', 'See all projects'],
    groups: [
      { icon: 'star', title: 'Our Work', links: [['/projects', 'Our Projects'], ['/gallery#gallery-clients', 'Our Customers'], ['/gallery#gallery-photos', 'Project Photos']] }
    ]
  },
  gallery: {
    img: '/img/bedroom-3.jpg', caption: 'Real Deeraj homes', cta: ['/gallery', 'Open the gallery'],
    groups: [
      { icon: 'image', title: 'Photos', links: [['/gallery#gallery-photos', 'Project Photos'], ['/gallery#gallery-clients', 'Our Customers']] }
    ]
  },
  '3d': {
    img: '/img/kitchen-2.jpg', caption: 'Explore every design in 3D', cta: ['/3d-design', 'Open the 3D studio'],
    groups: [
      { icon: 'cube', title: '3D Designs', links: [['/3d-design#gallery-kitchens', 'Kitchen Designs', true], ['/3d-design#gallery-bedrooms', 'Bedroom Designs', true], ['/3d-design#gallery-wardrobes', 'Wardrobe Designs', true], ['/3d-design#gallery-tvunits', 'TV Unit Designs', true]] }
    ]
  },
  partner: {
    img: '/img/wardrobe-2.jpg', caption: 'Grow with Deeraj Interiors', cta: ['/partner', 'Partner with us'],
    groups: [
      { icon: 'pin', title: 'Partner Programs', links: [['/partner#partner-franchise', 'Franchise'], ['/partner#partner-associate', 'Business Associate']] }
    ]
  }
};
const Ico = ({ name }) => (
  <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{I[name]}</svg>
);
function MegaMenu({ m }) {
  const { img } = useSite();
  const slot = Object.keys(MEGA).find((k) => MEGA[k] === m);
  return (
    <div className={`mega mega-${m.groups.length}`} role="menu">
      <Link to={m.cta[0]} className="mega-img" role="menuitem">
        <img src={img(`menu.${slot}`, m.img)} alt="" loading="lazy" />
        <span className="mega-img-cap">{m.caption}<b>{m.cta[1]} →</b></span>
      </Link>
      <div className="mega-cols">
        {m.groups.map((g) => (
          <div className="mega-col" key={g.title}>
            <p className="mega-h"><Ico name={g.icon} />{g.title}</p>
            <ul>
              {g.links.map(([to, label, is3d]) => (
                <li key={to + label}><Link to={to} role="menuitem">{label}{is3d && <span className="badge3d">3D</span>}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

const Chevron = () => (
  <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
);
const TIco = ({ d }) => <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
const Badge3D = () => <span className="badge3d">3D</span>;

export default function Header() {
  const { img, wa, t } = useSite();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { hash } = location;
  const hashOwner = NAV.some((x) => x.hash && x.hash === hash && x.to.split('#')[0] === location.pathname); // e.g. 3D Design on /gallery#gallery-viewer
  // hush: hide an open mega menu right after a link in it is clicked (until the mouse leaves the bar)
  const [hush, setHush] = useState(false);
  const first = useRef(true); // (kept) previous first-render guard
  const lastUrl = useRef(location.pathname + location.hash); // only hush when the page really changed (also safe in dev double-render)
  useEffect(() => { setOpen(false); const u = location.pathname + location.hash; if (lastUrl.current === u) return; lastUrl.current = u; setHush(true); const a = document.activeElement; if (a && a.closest && a.closest('.links')) a.blur(); }, [location.pathname, location.hash]);

  // glass menu bar: see-through at the top (over the home hero photo), solid white after scrolling
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [location.pathname]);
  const overHero = false; // see-through over the home hero is switched off: plain white bar everywhere (was: location.pathname === '/')

  const SHOW_TOPBAR = true; // thin contact bar above the menu (set false to hide)
  const phone = t('phone') || '+91 90007 00930';
  const email = t('email') || 'deerajinteriors@gmail.com';
  return (
    <>
    {SHOW_TOPBAR && (
      <div className="topbar">
        <div className="wrap topbar-in">
          <div className="topbar-l">
            <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}><TIco d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />{phone}</a>
            <a href={`mailto:${email}`} className="topbar-mail"><TIco d="M4 4h16v16H4zM4 6l8 7 8-7" />{email}</a>
            <span className="topbar-loc"><TIco d="M12 22s7-6.1 7-12a7 7 0 0 0-14 0c0 5.9 7 12 7 12zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />Kompally · Hitech City · Medchal factory</span>
          </div>
          <div className="topbar-r">
            <span>Free 3D design with every home</span>
            <a href={wa()} target="_blank" rel="noopener noreferrer" className="topbar-wa">WhatsApp us</a>
          </div>
        </div>
      </div>
    )}
    <header className={'site-nav nav-dark nav-glass' + (scrolled ? ' is-solid' : '') + (overHero && !scrolled ? ' over-hero' : '') + (hush ? ' mega-hush' : '')} onMouseLeave={() => setHush(false)}>
      <div className="wrap">
        <div className="nav-in">
          <Link className="brand brand-logo" to="/" aria-label="Deeraj Interiors home"><img className="logo-on-dark" src={img('brand.logoLight', '/logo-light.png')} alt="Deeraj Interiors" width="523" height="129" /><img className="logo-on-light" src={img('brand.logo', '/logo.png')} alt="" aria-hidden="true" width="523" height="129" /></Link>
          <nav className="links" aria-label="Main" onClick={(e) => { if (e.target.closest && e.target.closest('.mega a, .menu a')) setHush(true); }}>
            {NAV_DESKTOP().map((n) => (
              <div className={'dd' + (megaDesktop(n) ? ' has-mega' : '')} key={n.page} data-page={n.page}>
                <NavLink end={n.page === 'home'} className={({ isActive }) => 'nl' + (isActive && (n.hash ? hash === n.hash : !hashOwner) ? ' active' : '')} to={n.to}>
                  {n.label} {n.menu && <Chevron />}
                </NavLink>
                {megaDesktop(n) && <MegaMenu m={megaDesktop(n)} />}
                {n.menu && !megaDesktop(n) && (
                  <div className="menu">
                    {n.menu.map(([to, label, is3d]) => <Link key={to + label} to={to}>{label} {is3d && <Badge3D />}</Link>)}
                  </div>
                )}
              </div>
            ))}
          </nav>
          <div className="nav-cta">
            {/* hidden on request (the floating "Free consultation" button is on every page):
            <Link className="btn btn-primary" to="/contact"><span className="cta-long">Book free consultation</span><span className="cta-short">Free consultation</span></Link>
            */}
            <button className="burger" type="button" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}>
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            </button>
          </div>
        </div>
      </div>

      <Offcanvas show={open} onHide={() => setOpen(false)} placement="end" className="mnav-oc" aria-labelledby="mnav-title">
        <Offcanvas.Header closeButton>
          <Offcanvas.Title id="mnav-title" className="brand brand-logo"><img src={img('brand.logo', '/logo.png')} alt="Deeraj Interiors" width="523" height="129" /></Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <nav aria-label="Mobile">
            {NAV_SHOWN().map((n) => (
              <div key={n.page}>
                <NavLink end={n.page === 'home'} className={({ isActive }) => 'mlink' + (isActive && (n.hash ? hash === n.hash : !hashOwner) ? ' active' : '')} to={n.to}>{n.label}</NavLink>
                {n.menu && n.menu.filter(([to]) => to.includes('#')).map(([to, label, is3d]) => (
                  <Link key={to} className="mlink sub" to={to}>{label} {is3d && <Badge3D />}</Link>
                ))}
              </div>
            ))}
          </nav>
          <Link className="btn btn-primary w-100 mt-4" to="/contact">Book free consultation</Link>
          <a className="btn btn-wa w-100 mt-2" href={wa()}>Chat on WhatsApp</a>
        </Offcanvas.Body>
      </Offcanvas>
    </header>
    </>
  );
}
