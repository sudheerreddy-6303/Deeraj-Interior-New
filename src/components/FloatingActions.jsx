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
        <a className="fab-btn fab-yt" href={yt} target="_blank" rel="noreferrer" aria-label="YouTube"><Ico d={I.yt} /><span className="fab-tip">YouTube</span></a>
        <a className="fab-btn fab-ig" href={ig} target="_blank" rel="noreferrer" aria-label="Instagram"><Ico d={I.ig} /><span className="fab-tip">Instagram</span></a>
        <a className="fab-btn fab-wa" href={wa()} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><Ico d={I.wa} /><span className="fab-tip">WhatsApp</span></a>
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
