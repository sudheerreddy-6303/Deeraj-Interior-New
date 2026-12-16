import { useEffect, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useSite } from '../lib/site.jsx';
import { HeroForm } from './Forms.jsx';

// Bottom-right floating buttons on every page: WhatsApp, Instagram, YouTube and Free consultation.
// Instagram / YouTube links come from Admin → Website → Text & contact.
// "Free consultation" opens the consultation form in a popup (saved to Admin → Enquiries).
const I = {
  wa: <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z" />,
  ig: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></>,
  yt: <><path d="M22 8.5a3 3 0 0 0-2.1-2.1C18 6 12 6 12 6s-6 0-7.9.4A3 3 0 0 0 2 8.5 31 31 0 0 0 2 12a31 31 0 0 0 .1 3.5 3 3 0 0 0 2 2.1C6 18 12 18 12 18s6 0 7.9-.4a3 3 0 0 0 2.1-2.1A31 31 0 0 0 22 12a31 31 0 0 0 0-3.5z" /><path d="m10 9.5 5 2.5-5 2.5z" fill="currentColor" /></>,
  cal: <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M16 2v4M8 2v4M3 10h18M9 15l2 2 4-4" /></>
};
// Real brand logos (Dec 2026): WhatsApp, Instagram and YouTube in their own colours
const BRAND = {
  wa: <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.42.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.48-8.41z" /></svg>,
  ig: <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1"><rect x="2.6" y="2.6" width="18.8" height="18.8" rx="5.4" /><circle cx="12" cy="12" r="4.3" /><circle cx="17.6" cy="6.4" r="1.25" fill="currentColor" stroke="none" /></svg>,
  yt: <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24"><path fill="#ff0000" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8z" /><path fill="#fff" d="M9.6 15.6V8.4l6.3 3.6z" /></svg>
};
const Ico = ({ d }) => <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{d}</svg>;

export default function FloatingActions() {
  const { wa, t } = useSite();
  const [open, setOpen] = useState(false);
  // other buttons on the site can open the same popup: window.dispatchEvent(new Event('di:consult'))
  useEffect(() => { const on = () => setOpen(true); window.addEventListener('di:consult', on); return () => window.removeEventListener('di:consult', on); }, []);
  // always shown; until your own links are saved in Admin → Text & contact, they open a search for "Deeraj Interiors"
  const ig = t('social.instagram') || 'https://www.instagram.com/explore/search/keyword/?q=deeraj%20interiors';
  const yt = t('social.youtube') || 'https://www.youtube.com/results?search_query=deeraj+interiors';
  return (
    <>
      <div className="fab" role="group" aria-label="Contact Deeraj Interiors">
        <a className="fab-btn fab-yt" href={yt} target="_blank" rel="noreferrer" aria-label="YouTube">{BRAND.yt}{/* previous: <Ico d=I.yt /> */}<span className="fab-tip">YouTube</span></a>
        <a className="fab-btn fab-ig" href={ig} target="_blank" rel="noreferrer" aria-label="Instagram">{BRAND.ig}{/* previous: <Ico d=I.ig /> */}<span className="fab-tip">Instagram</span></a>
        <a className="fab-btn fab-wa" href={wa()} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp">{BRAND.wa}{/* previous: <Ico d=I.wa /> */}<span className="fab-tip">WhatsApp</span></a>
        <button type="button" className="fab-btn fab-consult" onClick={() => setOpen(true)} aria-haspopup="dialog">
          <Ico d={I.cal} /><span className="fab-lbl">Free consultation</span>
        </button>
      </div>
      <Modal show={open} onHide={() => setOpen(false)} centered className="di-modal fab-modal" aria-labelledby="fab-title">
        <Modal.Header closeButton className="border-0 pb-0">
          <Modal.Title as="h2" id="fab-title" className="h4 mb-0">Book a free consultation</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pt-2">
          <p className="text-secondary small mb-3">Share your details and our design team will call you within 1 hour.</p>
          <HeroForm />
        </Modal.Body>
      </Modal>
    </>
  );
}
