import { useEffect, useRef, useState } from 'react';
import { useToast } from '../components/Toasts.jsx';
import { money } from './storeUtils.jsx';

// Share a product: WhatsApp (opens WhatsApp with the product name, price and link),
// plus the phone's own share sheet / copy link. Added alongside the existing buttons.
// previous: const productLink = (p) => `${window.location.origin}/store/product/${p.id}`;
// Dec 2026: share the server link so WhatsApp/Facebook show this product's photo, name and price
// (people who tap it are sent straight on to /store/product/<id>)
const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '').replace(/\/api$/, '');
const slug = (t) => String(t || '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70);
const productLink = (p) => `${API_ORIGIN || window.location.origin}/api/share/product/${p.id}-${slug(p.name)}`;
// previous: const shareText = (p) => `${p.name} – ${money(p.price)}\nCheck it out at Deeraj Interiors online store:\n${productLink(p)}`;
// Dec 2026: only the link is sent, like Vyaparify — WhatsApp shows the photo, name, text and price in the preview card
const SHARE_LINK_ONLY = true;
const shareText = (p) => (SHARE_LINK_ONLY ? productLink(p) : `${p.name} – ${money(p.price)}\nCheck it out at Deeraj Interiors online store:\n${productLink(p)}`);

const WaIcon = ({ s = 18 }) => (
  <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9s-.5-.1-.7.1-.8.9-.9 1.1-.3.2-.6.1a8.2 8.2 0 0 1-4-3.5c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.8.4 3.5 3.5 0 0 0-1.1 2.6 6 6 0 0 0 1.3 3.2 13.7 13.7 0 0 0 5.3 4.6c2 .8 2.7.9 3.7.8a3.1 3.1 0 0 0 2-1.4 2.5 2.5 0 0 0 .2-1.4c-.1-.2-.3-.3-.6-.4zM12 2a10 10 0 0 0-8.6 15l-1.4 5 5.2-1.4A10 10 0 1 0 12 2z" /></svg>
);
const ShareIcon = ({ s = 18 }) => (
  <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" /></svg>
);

export const waShareUrl = (p) => `https://wa.me/?text=${encodeURIComponent(shareText(p))}`;

async function shareMore(p, notify) {
  const url = productLink(p);
  try {
    if (navigator.share) { await navigator.share({ title: p.name, text: `${p.name} – ${money(p.price)}`, url }); return; }
    await navigator.clipboard.writeText(url);
    notify && notify('Product link copied');
  } catch (e) {
    if (e && e.name === 'AbortError') return; // user closed the share sheet
    notify && notify('Could not share. Please copy the link from the address bar.', 'danger');
  }
}

/** Full share row for the product page / popup. */
export default function ShareProduct({ p }) {
  const notify = useToast();
  if (!p) return null;
  return (
    <div className="pd-share">
      {/* previous: <span>Share:</span> + <WaIcon /> WhatsApp + <ShareIcon /> More / Copy link */}
      <a className="pd-share-wa" href={waShareUrl(p)} target="_blank" rel="noopener noreferrer">Share</a>
      <button type="button" className="pd-share-more" onClick={() => shareMore(p, notify)}>Copy link</button>
    </div>
  );
}

/** Small round WhatsApp share button on a product card. */
export function ShareCardButton({ p }) {
  return (
    <a className="pc-share" href={waShareUrl(p)} target="_blank" rel="noopener noreferrer"
      aria-label={`Share ${p.name}`} title="Share">Share{/* previous: <WaIcon s={17} /> */}</a>
  );
}

/** Round share button for the top-right corner of the big product photo, with a small menu. */
export function ShareCorner({ p }) {
  const notify = useToast();
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', esc); };
  }, [open]);
  if (!p) return null;
  const copy = async () => {
    setOpen(false);
    try { await navigator.clipboard.writeText(productLink(p)); notify('Product link copied'); }
    catch (e) { notify('Could not copy. Please copy the link from the address bar.', 'danger'); }
  };
  return (
    <div className="pd-sharec" ref={box}>
      <button type="button" className="pd-sharec-btn" aria-label="Share this product" aria-expanded={open} onClick={() => setOpen((x) => !x)}><ShareIcon s={19} /></button>
      {open && (
        <div className="pd-sharec-menu" role="menu">
          <a role="menuitem" href={waShareUrl(p)} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>Share on WhatsApp</a>
          <button role="menuitem" type="button" onClick={copy}>Copy link</button>
          {typeof navigator !== 'undefined' && navigator.share && <button role="menuitem" type="button" onClick={() => { setOpen(false); shareMore(p, notify); }}>More options…</button>}
        </div>
      )}
    </div>
  );
}
