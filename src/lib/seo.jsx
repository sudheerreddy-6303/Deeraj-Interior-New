import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// SEO for every page: title, description, canonical link, social-share (Open Graph / Twitter) tags
// and robots rules. Set VITE_SITE_URL (e.g. https://www.deerajinteriors.com) so links use your real domain.
export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://www.deerajinteriors.com').replace(/\/$/, '');
const BRAND = 'Deeraj Interiors';
const DEFAULT_IMG = '/img/franchise-showroom-hd.jpg';

const PAGES = {
  '/': ['Deeraj Interiors | Interior Designers & Modular Kitchens in Hyderabad',
    'Interior design, modular kitchens, wardrobes and full home interiors in Hyderabad. Made in our own 15,000 sq.ft factory, 45-day handover and 25-year warranty. Book a free 3D design.', '/img/living-1.jpg'],
  '/about': ['About Us – Interior Design Company in Hyderabad | Deeraj Interiors',
    'Since 2021, Deeraj Interiors has delivered 250+ homes and offices. Meet our team, see our services and visit our experience centres in Kompally and Hitech City.'],
  '/services': ['Interior Design Services – Kitchens, Wardrobes, Turnkey | Deeraj Interiors',
    'Modular kitchens, wardrobes, TV units, full home interiors, renovation and commercial interiors in Hyderabad, designed and installed by one team.'],
  '/commercial-projects': ['Commercial Interiors – Offices, Hospitals, Schools | Deeraj Interiors',
    'Commercial interior design and fit-outs in Hyderabad for offices, hospitals, colleges, schools, showrooms, restaurants and hotels, made in our own factory.', '/img/factory-floor.jpg'],
  '/factory': ['Modular Furniture Factory in Medchal, Hyderabad | Deeraj Modulars',
    'Our 15,000 sq.ft modular factory in Medchal makes kitchens, wardrobes and furniture with CNC precision. B2B partnerships for architects, designers and builders.', '/img/factory-floor.jpg'],
  '/projects': ['Our Interior Projects in Hyderabad – Apartments & Villas | Deeraj Interiors',
    'See apartments, villas and independent homes we have designed and delivered across Hyderabad, from Kokapet to Kompally.', '/img/living-2.jpg'],
  '/gallery': ['Interior Design Gallery – Bedrooms, Kitchens, Living Rooms | Deeraj Interiors',
    'Real photos and videos of Deeraj homes: master bedrooms, L-shaped and parallel kitchens, TV units and wardrobes.', '/img/bedroom-1.jpg'],
  '/3d-design': ['3D Interior Design Studio – See Your Home in 3D | Deeraj Interiors',
    'Spin kitchens, bedrooms, wardrobes and TV units in live 3D, try finishes and colours, then get a free quote.', '/img/kitchen-2.jpg'],
  '/franchise': ['Interior Design Franchise Opportunity | Deeraj Interiors',
    'Start your own Deeraj Interiors franchise with factory-backed supply, marketing support and branding. Investment details and how to apply.', '/img/franchise-store-hd.jpg'],
  '/partner': ['Partner With Us | Deeraj Interiors', 'Partner with Deeraj Interiors: franchise and B2B collaboration opportunities.'],
  '/store': ['Online Home Décor Store – Wall Art, Mirrors, Furniture | Deeraj Interiors',
    'Shop wall art, mirrors, sculptures, tableware and furniture online. Secure online payment, free delivery across Hyderabad on bigger orders.', '/img/franchise-decor-hd.jpg'],
  '/contact': ['Contact Us – Experience Centres in Kompally & Hitech City | Deeraj Interiors',
    'Call, WhatsApp or visit Deeraj Interiors at Suchitra-Kompally, Nanakramguda-Hitech City or our Medchal factory. Book a free consultation.'],
  // Google (Dec 2026): local search pages (text in lib/areas.js)
  '/interior-designers-hyderabad': ['Interior Designers in Hyderabad – Homes, Kitchens & Offices | Deeraj Interiors', 'Interior designers in Hyderabad with our own 15,000 sq.ft modular factory. Full home interiors, modular kitchens and wardrobes, 45-day handover, 25-year warranty and a free 3D design.', '/img/living-1.jpg'],
  '/interior-designers-kompally': ['Interior Designers in Kompally & Suchitra, Hyderabad | Deeraj Interiors', 'Interior designers in Kompally with an experience centre at Suchitra Circle. Modular kitchens, wardrobes and full home interiors made in our Medchal factory. Free 3D design.', '/img/kitchen-1.jpg'],
  '/interior-designers-hitech-city': ['Interior Designers in Hitech City, Gachibowli & Nanakramguda | Deeraj Interiors', 'Interior designers near Hitech City, Gachibowli, Financial District and Kokapet, with an experience centre at Nanakramguda. Modular kitchens, wardrobes, full homes and offices.', '/img/bedroom-1.jpg'],
  '/modular-kitchens-hyderabad': ['Modular Kitchens in Hyderabad – L-Shaped, Parallel, Island | Deeraj Interiors', 'Modular kitchens in Hyderabad made in our own Medchal factory: L-shaped, parallel, U-shaped and island kitchens with a 25-year warranty. See your kitchen in 3D for free.', '/img/kitchen-2.jpg'],
  '/wardrobes-hyderabad': ['Modular Wardrobes in Hyderabad – Sliding, Hinged, Walk-in | Deeraj Interiors', 'Sliding, hinged and walk-in wardrobes in Hyderabad, made to measure in our own Medchal factory with a 25-year warranty. Free 3D design and 45-day handover.', '/img/wardrobe-1.jpg']
};

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.setAttribute('content', content);
}
function setLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) { el = document.createElement('link'); el.setAttribute('rel', rel); document.head.appendChild(el); }
  el.setAttribute('href', href);
}
const abs = (u) => (/^https?:/i.test(u) ? u : `${SITE_URL}${u.startsWith('/') ? '' : '/'}${u}`);

/** Apply SEO tags. Used by the route-level <Seo/> and by the product page. */
export function applySeo({ title, description, path, image, type = 'website', noindex = false }) {
  if (title) document.title = title;
  const url = SITE_URL + (path === '/' ? '/' : path.replace(/\/$/, ''));
  if (description) { setMeta('name', 'description', description); setMeta('property', 'og:description', description); setMeta('name', 'twitter:description', description); }
  setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');
  setLink('canonical', url);
  setMeta('property', 'og:site_name', BRAND);
  setMeta('property', 'og:type', type);
  setMeta('property', 'og:url', url);
  setMeta('property', 'og:title', title || BRAND);
  setMeta('property', 'og:image', abs(image || DEFAULT_IMG));
  setMeta('property', 'og:locale', 'en_IN');
  setMeta('name', 'twitter:card', 'summary_large_image');
  setMeta('name', 'twitter:title', title || BRAND);
  setMeta('name', 'twitter:image', abs(image || DEFAULT_IMG));
}

/** Structured data (JSON-LD) for search engines; one block per id, replaced on page change. */
export function setJsonLd(id, data) {
  let el = document.getElementById(id);
  if (!data) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('script'); el.type = 'application/ld+json'; el.id = id; document.head.appendChild(el); }
  el.textContent = JSON.stringify(data);
}

/** Route-level SEO: runs on every page change. */
export default function Seo() {
  const { pathname } = useLocation();
  useEffect(() => {
    const path = pathname.replace(/\/+$/, '') || '/';
    if (path.startsWith('/store/product/')) return; // the product page sets its own (name, price, photo)
    setJsonLd('ld-product', null);
    const p = PAGES[path];
    if (p) applySeo({ title: p[0], description: p[1], path, image: p[2] });
    else applySeo({ title: `Page not found | ${BRAND}`, description: PAGES['/'][1], path, noindex: true });
    setJsonLd('ld-breadcrumb', path === '/' || !p ? null : {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: p[0].split(/[|–]/)[0].trim(), item: SITE_URL + path }
      ]
    });
  }, [pathname]);
  return null;
}
