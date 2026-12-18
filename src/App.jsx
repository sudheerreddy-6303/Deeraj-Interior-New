import { Suspense, lazy, useEffect } from 'react';
import Seo from './lib/seo.jsx'; // SEO tags for every page
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { ToastProvider } from './components/Toasts.jsx';
import { SiteProvider } from './lib/site.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import { initTilt } from './lib/effects.js';
import { trackPageView } from './lib/track.js';
import Home from './pages/Home.jsx';
// previous: import About from './pages/About.jsx';
const About = lazy(() => import('./pages/About.jsx')); // speed (Dec 2026): loads when the page is opened
// previous: import Services from './pages/Services.jsx';
const Services = lazy(() => import('./pages/Services.jsx')); // speed (Dec 2026): loads when the page is opened
// previous: import Factory from './pages/Factory.jsx';
const Factory = lazy(() => import('./pages/Factory.jsx')); // speed (Dec 2026): loads when the page is opened
// previous: import Projects from './pages/Projects.jsx';
const Projects = lazy(() => import('./pages/Projects.jsx')); // speed (Dec 2026): loads when the page is opened
// previous: import Gallery from './pages/Gallery.jsx';
const Gallery = lazy(() => import('./pages/Gallery.jsx')); // speed (Dec 2026): loads when the page is opened
// previous: import Partner from './pages/Partner.jsx';
const Partner = lazy(() => import('./pages/Partner.jsx')); // speed (Dec 2026): loads when the page is opened
// previous: import Franchise from './pages/Franchise.jsx';
const Franchise = lazy(() => import('./pages/Franchise.jsx')); // speed (Dec 2026): loads when the page is opened
// previous: import Design3D from './pages/Design3D.jsx';
const Design3D = lazy(() => import('./pages/Design3D.jsx')); // speed (Dec 2026): loads when the page is opened
// previous: import CommercialProjects from './pages/CommercialProjects.jsx';
const CommercialProjects = lazy(() => import('./pages/CommercialProjects.jsx')); // speed (Dec 2026): loads when the page is opened
// previous: import Store from './pages/Store.jsx';
const Store = lazy(() => import('./pages/Store.jsx')); // speed (Dec 2026): loads when the page is opened
// previous: import ProductPage from './pages/ProductPage.jsx';
const ProductPage = lazy(() => import('./pages/ProductPage.jsx')); // speed (Dec 2026): loads when the page is opened
// previous: import Contact from './pages/Contact.jsx';
const Contact = lazy(() => import('./pages/Contact.jsx')); // speed (Dec 2026): loads when the page is opened
const AreaPage = lazy(() => import('./pages/AreaPage.jsx')); // Google (Dec 2026): local pages, see lib/areas.js
// the admin panel is loaded only when someone opens /admin
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));

/** Scrolls to the top on page change, or to the section in the URL hash (e.g. /services#services-turnkey). */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) { window.scrollTo(0, 0); return undefined; }
    let tries = 0;
    const t = setInterval(() => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el || ++tries > 20) {
        clearInterval(t);
        if (el) window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 90), behavior: 'smooth' });
      }
    }, 50);
    return () => clearInterval(t);
  }, [pathname, hash]);
  return null;
}

function NotFound() {
  return (
    <section className="section">
      <div className="wrap text-center">
        <p className="eyebrow">404</p>
        <h1 className="h1">This page has <em className="hl">moved</em></h1>
        <p className="lead mx-auto">The page you are looking for is not here. Try the home page or talk to us on WhatsApp.</p>
        <div className="actions justify-content-center mt-4"><Link className="btn btn-primary" to="/">Go to home</Link><a className="btn btn-wa" href={'https://wa.me/' + (window.__DI_WA || '919000700930')}>Chat on WhatsApp</a></div>
      </div>
    </section>
  );
}

function Site() {
  useEffect(() => { initTilt(); }, []);
  // visitor counter: one page view per page opened
  const { pathname } = useLocation();
  useEffect(() => { trackPageView(pathname); }, [pathname]);
  return (
    <>
      <a className="visually-hidden-focusable skip" href="#main">Skip to content</a>
      <Seo />{/* page titles, descriptions, social tags (lib/seo.jsx) */}
      <Header />
      <main id="main">
        <Suspense fallback={<div className="page-loading" aria-busy="true"><span className="spinner-border text-primary" role="status" /></div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/factory" element={<Factory />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/partner" element={<Partner />} />
          <Route path="/franchise" element={<Franchise />} />
          <Route path="/3d-design" element={<Design3D />} />
          <Route path="/commercial-projects" element={<CommercialProjects />} />
          <Route path="/store" element={<Store />} />
          <Route path="/store/product/:id" element={<ProductPage />} />
          <Route path="/contact" element={<Contact />} />
          {/* Google (Dec 2026): local search pages */}
          <Route path="/interior-designers-hyderabad" element={<AreaPage />} />
          <Route path="/interior-designers-kompally" element={<AreaPage />} />
          <Route path="/interior-designers-hitech-city" element={<AreaPage />} />
          <Route path="/modular-kitchens-hyderabad" element={<AreaPage />} />
          <Route path="/wardrobes-hyderabad" element={<AreaPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <ToastProvider>
    <SiteProvider>
      <ScrollManager />
      <Routes>
        <Route path="/admin/*" element={<Suspense fallback={<div className="d-flex justify-content-center py-5"><span className="spinner-border text-primary" role="status" /></div>}><AdminApp /></Suspense>} />
        <Route path="/*" element={<Site />} />
      </Routes>
    </SiteProvider>
    </ToastProvider>
  );
}
