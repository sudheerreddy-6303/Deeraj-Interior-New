import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useSite } from '../lib/site.jsx';

// Festival offer (Dec 2026). Three ways to show it: 'bar' (thin strip under the menu), 'popup'
// (greets visitors on the home page, once per visit), 'banner' (large banner on the home page).
// Text and photo can be changed in Admin → Website → Text & contact / Page images (keys offer.*).
// The words below are only the sample shown until your own offer is saved.
export const OFFER_DEFAULTS = {
  // Christmas 2026 offer (from the poster)
  'offer.tag': 'Christmas offer',
  'offer.title': 'Book your home interiors & get a chimney FREE (worth ₹20,000)',
  'offer.text': 'Plus up to 40% off on décor, furniture and furnishing. Book a free consultation with our designers today.',
  'offer.short': 'Book your home interiors & get a chimney FREE worth ₹20,000 — up to 40% off on décor, furniture & furnishing',
  'offer.btn': 'Claim the offer',
  'offer.until': 'T&C applicable',
  'offer.code': '',
  'offer.points': 'FREE chimney worth ₹20,000 with your home interiors\nUp to 40% off on décor\nUp to 40% off on furniture\nUp to 40% off on furnishing',
  'offer.phones': '9014300930, 9000700930'
};

function useOffer() {
  const { t, img } = useSite();
  const tx = (k) => t(k) || OFFER_DEFAULTS[k];
  // poster: your own offer poster (Admin → Page images → "Festival offer poster"); shown complete, never cropped
  return { tx, photo: img('offer.banner', '/img/franchise-kitchen-hd.jpg'), poster: img('offer.poster', '/img/offers/christmas-offer.jpg') };
}
const consult = () => window.dispatchEvent(new Event('di:consult'));
const Spark = () => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z" /></svg>
);

/* 1 — thin strip under the menu bar */
export function OfferBar() {
  const { tx } = useOffer();
  const [shut, setShut] = useState(() => { try { return sessionStorage.getItem('di-offer-bar') === 'x'; } catch (e) { return false; } });
  if (shut) return null;
  return (
    <div className="fo-bar" role="region" aria-label="Festival offer">
      <div className="wrap fo-bar-in">
        <Spark />
        <p><b>{tx('offer.tag')}:</b> {tx('offer.short')} <span className="fo-bar-until">· {tx('offer.until')}</span></p>
        <button type="button" className="fo-bar-btn" onClick={consult}>{tx('offer.btn')}</button>
        <button type="button" className="fo-x" aria-label="Close offer" onClick={() => { setShut(true); try { sessionStorage.setItem('di-offer-bar', 'x'); } catch (e) { /* ignore */ } }}>×</button>
      </div>
    </div>
  );
}

/* 2 — popup on the home page (shown once per visit, a moment after the page opens) */
// true (Dec 2026): the popup opens every time the home page is opened or refreshed;
// false = only once per browser visit (previous — after closing it, it stayed hidden until the browser tab was closed)
const POP_EVERY_LOAD = true;
// where the popup opens (Dec 2026): 'corner' = small card at the bottom-right, the page stays usable;
// 'center' = big popup in the middle with a dark background (previous)
const POP_PLACE = 'corner';
const backClass = POP_PLACE === 'corner' ? 'fo-pop-back fo-corner' : 'fo-pop-back';
export function OfferPopup({ force }) {
  const { tx, photo, poster } = useOffer();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let seen = false; try { seen = sessionStorage.getItem('di-offer-pop') === 'x'; } catch (e) { /* ignore */ }
    if (seen && !force && !POP_EVERY_LOAD) return undefined;
    const id = setTimeout(() => setOpen(true), force ? 300 : 2500);
    return () => clearTimeout(id);
  }, [force]);
  const close = () => { setOpen(false); try { sessionStorage.setItem('di-offer-pop', 'x'); } catch (e) { /* ignore */ } };
  useEffect(() => {
    if (!open) return undefined;
    const k = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [open]);
  if (!open) return null;
  if (poster && poster !== '/') {
    return createPortal((
      <div className={backClass} onClick={POP_PLACE === 'corner' ? undefined : close}>{/* previous: className="fo-pop-back" onClick={close} */}
        <div className="fo-poster-pop" role="dialog" aria-modal={POP_PLACE !== 'corner'} aria-label={tx('offer.tag')} onClick={(e) => e.stopPropagation()}>
          <button type="button" className="fo-x fo-pop-x" aria-label="Close offer" onClick={close}>×</button>
          <img src={poster} alt={`${tx('offer.tag')}: ${tx('offer.title')}`} />
          <div className="fo-poster-actions">
            <button type="button" className="btn btn-primary" onClick={() => { close(); consult(); }}>{tx('offer.btn')}</button>
            <a className="btn btn-outline" href={`tel:${tx('offer.phones').split(',')[0].replace(/[^\d+]/g, '')}`}>Call now</a>
          </div>
        </div>
      </div>
    ), document.body);
  }
  return createPortal((
    <div className={backClass} onClick={POP_PLACE === 'corner' ? undefined : close}>{/* previous: className="fo-pop-back" onClick={close} */}
      <div className="fo-pop" role="dialog" aria-modal={POP_PLACE !== 'corner'} aria-labelledby="fo-pop-title" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="fo-x fo-pop-x" aria-label="Close offer" onClick={close}>×</button>
        <div className="fo-pop-ph"><img src={photo} alt="" /><span className="fo-chip"><Spark />{tx('offer.tag')}</span></div>
        <div className="fo-pop-tx">
          <h2 id="fo-pop-title">{tx('offer.title')}</h2>
          <p>{tx('offer.text')}</p>
          {tx('offer.code') && <p className="fo-code">Use code <b>{tx('offer.code')}</b></p>}
          <div className="fo-pop-actions">
            <button type="button" className="btn btn-primary" onClick={() => { close(); consult(); }}>{tx('offer.btn')}</button>
            <button type="button" className="btn btn-outline" onClick={close}>Maybe later</button>
          </div>
          <small>{tx('offer.until')}</small>
        </div>
      </div>
    </div>
  ), document.body);
}

/* 3 — large banner on the home page */
export function OfferBanner() {
  const { tx, photo, poster } = useOffer();
  const points = tx('offer.points').split('\n').map((x) => x.trim()).filter(Boolean);
  const phones = tx('offer.phones').split(',').map((x) => x.trim()).filter(Boolean);
  if (poster && poster !== '/') {
    return (
      <section className="fo-banner-sec" aria-label="Festival offer">
        <div className="wrap">
          <div className="fo-pbanner">
            <button type="button" className="fo-pbanner-ph" onClick={consult} aria-label={`${tx('offer.tag')} poster – claim the offer`}>
              <img src={poster} alt={`${tx('offer.tag')}: ${tx('offer.title')}`} loading="lazy" />
            </button>
            <div className="fo-pbanner-tx">
              <span className="fo-chip"><Spark />{tx('offer.tag')}</span>
              <h2>{tx('offer.title')}</h2>
              <ul>{points.map((x) => <li key={x}>{x}</li>)}</ul>
              <div className="fo-banner-actions">
                <button type="button" className="btn fo-btn-light" onClick={consult}>{tx('offer.btn')}</button>
                {phones.map((ph) => <a key={ph} className="fo-phone" href={`tel:${ph.replace(/[^\d+]/g, '')}`}>📞 {ph}</a>)}
              </div>
              <small>{tx('offer.until')}</small>
            </div>
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="fo-banner-sec" aria-label="Festival offer">
      <div className="wrap">
        <div className="fo-banner">
          <div className="fo-banner-tx">
            <span className="fo-chip"><Spark />{tx('offer.tag')}</span>
            <h2>{tx('offer.title')}</h2>
            <p>{tx('offer.text')}</p>
            {tx('offer.code') && <p className="fo-code">Use code <b>{tx('offer.code')}</b></p>}
            <div className="fo-banner-actions">
              <button type="button" className="btn fo-btn-light" onClick={consult}>{tx('offer.btn')}</button>
              <Link className="fo-link" to="/contact">Talk to a designer →</Link>
            </div>
            <small>{tx('offer.until')}</small>
          </div>
          <div className="fo-banner-ph"><img src={photo} alt="Modular kitchen by Deeraj Interiors" loading="lazy" /></div>
        </div>
      </div>
    </section>
  );
}
