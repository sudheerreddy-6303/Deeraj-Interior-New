import { useEffect, useRef, useState } from 'react';
import { api, fileUrl } from '../lib/api.js';
import { useSite } from '../lib/site.jsx';

// Client reviews as flip cards: the front shows the client's home and photo,
// the back (on hover, tap or Enter) shows their review.
//
// Photos: save the client's photo as client/public/img/clients/<photo> (square, 200×200 or larger)
// and, if you have it, a photo of their completed home as client/public/img/clients/<home>.
// Until a client photo is added the card shows initials; `homeFallback` is used for the home photo.
export const REVIEWS = [
  { name: 'Mr. Sreedhar Reddy', place: 'Suchitra, Hyderabad', photo: 'sreedhar-reddy.jpg', home: 'sreedhar-reddy-home.jpg', homeFallback: '/img/living-1.jpg',
    project: 'Trividya College', rating: 5, gallery: ['/img/living-1.jpg', '/img/kitchen-2.jpg', '/img/wardrobe-1.jpg'], text: 'Deeraj Interiors provided exceptional, timely and professional designs for Trividya College.' },
  { name: 'Mr. Anvesh Reddy', place: 'Alwal, Hyderabad', photo: 'anvesh-reddy.jpg', home: 'anvesh-reddy-home.jpg', homeFallback: '/img/kitchen-1.jpg',
    project: '', rating: 5, gallery: ['/img/kitchen-1.jpg', '/img/living-2.jpg', '/img/bedroom-3.jpg'], text: 'The quality of materials and finishing is outstanding.' },
  { name: 'Dr. Ratnakar', place: 'Kompally, Hyderabad', photo: 'ratnakar.jpg', home: 'ratnakar-home.jpg', homeFallback: '/img/bedroom-1.jpg',
    project: '', rating: 5, gallery: ['/img/bedroom-1.jpg', '/img/wardrobe-2.jpg', '/img/kitchen-2.jpg'], text: 'Very transparent pricing with no hidden costs.' }
];

const initials = (name) => name.replace(/^(Mr|Mrs|Ms|Dr)\.?\s+/i, '').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

function Avatar({ r, size = '' }) {
  const [failed, setFailed] = useState(!(r.photoUrl || r.photo));
  return (
    <span className={'tf-avatar ' + size}>
      {failed
        ? <span className="tf-initials" aria-hidden="true">{initials(r.name)}</span>
        : <img src={r.photoUrl || `/img/clients/${r.photo}`} alt="" loading="lazy" onError={() => setFailed(true)} />}
    </span>
  );
}

function HomePhoto({ r }) {
  const [src, setSrc] = useState(r.homeUrl || (r.home ? `/img/clients/${r.home}` : r.homeFallback));
  return <img className="tf-home" src={src} alt="" loading="lazy" onError={() => src !== r.homeFallback && setSrc(r.homeFallback)} />;
}

const Pin = () => (
  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z" /><circle cx="12" cy="10" r="2.5" /></svg>
);

function FlipCard({ r, copy = false }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className={'tf-card' + (flipped ? ' is-flipped' : '')} aria-hidden={copy || undefined}>
      <button type="button" tabIndex={copy ? -1 : undefined} className="tf-inner" aria-pressed={flipped} aria-label={`${r.name}, ${r.place}. ${flipped ? 'Showing review' : 'Show review'}`}
        onClick={() => setFlipped((f) => !f)}>
        {/* front */}
        <span className="tf-face tf-front">
          <span className="tf-photo"><HomePhoto r={r} /></span>
          <Avatar r={r} />
          <span className="tf-name">{r.name}</span>
          <span className="tf-place"><Pin />{r.place}</span>
          {r.project && <span className="tf-chip">
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10.5 12 3l9 7.5V21H3z" /><path d="M9 21v-6h6v6" /></svg>
            {r.project}
          </span>}
          <span className="tf-hint" aria-hidden="true">Hover or tap to read review ↻</span>
        </span>
        {/* back */}
        <span className="tf-face tf-back">
          <span className="tf-q" aria-hidden="true">“</span>
          <span className="tf-stars" aria-label="Rated 5 out of 5">★★★★★</span>
          <span className="tf-text">“{r.text}”</span>
          <span className="tf-by"><Avatar r={r} size="sm" /><span><b>{r.name}</b><small>{r.place}</small></span></span>
        </span>
      </button>
    </div>
  );
}

// Wide review card: client photo on the left; heading, name, place, stars, review,
// 3 photos of their home and the project name on the right.
// Optional fields per review: rating (1-5, default 5), gallery (up to 3 photo paths), project.
function ClientPhoto({ r }) {
  const [failed, setFailed] = useState(!(r.photoUrl || r.photo));
  const fallback = r.home ? `/img/clients/${r.home}` : r.homeFallback;
  return (
    <span className="rv-photo">
      {failed
        ? <><HomePhoto r={r} /><span className="rv-ini" aria-hidden="true">{initials(r.name)}</span></>
        : <img src={r.photoUrl || `/img/clients/${r.photo}`} alt={`${r.name}`} loading="lazy" onError={() => setFailed(true)} data-fallback={fallback} />}
    </span>
  );
}

function ReviewCard({ r, copy = false }) {
  const rating = Math.max(1, Math.min(5, Number(r.rating) || 5));
  const pics = (r.gallery || []).filter(Boolean).slice(0, 3);
  return (
    <article className="rv-card" aria-hidden={copy || undefined}>
      <ClientPhoto r={r} />
      <div className="rv-body">
        {/* client name in the heading ("Customer Review" removed on request) */}
        <h3 className="rv-head"><span className="rv-qm" aria-hidden="true">“</span>{r.name}</h3>
        <p className="rv-place"><Pin />{r.place}</p>
        <p className="rv-rate"><span className="rv-stars" aria-label={`Rated ${rating} out of 5`}>{'★'.repeat(rating)}<i>{'★'.repeat(5 - rating)}</i></span><b>{rating.toFixed(1)} / 5</b></p>
        <blockquote className="rv-quote"><span className="rv-q1" aria-hidden="true">“</span>{r.text}<span className="rv-q2" aria-hidden="true">”</span></blockquote>
        {pics.length > 0 && <div className="rv-pics">{pics.map((src, k) => <img key={k} src={src} alt="" loading="lazy" />)}</div>}
        {r.project && <span className="rv-proj">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10.5 12 3l9 7.5V21H3z" /><path d="M9 21v-6h6v6" /></svg>
          Project: {r.project}
        </span>}
      </div>
      <svg className="rv-wave" aria-hidden="true" viewBox="0 0 1200 60" preserveAspectRatio="none"><path d="M0 34 C 260 70 520 0 780 22 S 1080 54 1200 18 V60 H0z" /></svg>
    </article>
  );
}

// 'wide' = new review card (photo left, details right); 'flip' = previous flip cards
const CARD_STYLE = 'wide';

// Reviews scroll slowly from right to left in an endless loop.
// The set is repeated so the strip never runs out; hovering (or tapping a card) pauses it.
const SPEED = 9; // seconds per card — raise to scroll slower

// Reviews come from the database (Admin → Client reviews). If the API cannot be reached,
// the built-in REVIEWS above are shown so the section is never empty by mistake.
const media = (u) => (!u ? '' : /^\/uploads\//.test(u) ? fileUrl(u) : u);
const fromDb = (t, file = (x) => x) => ({
  name: t.name, place: t.place, project: t.project, text: t.text, rating: t.rating,
  photoUrl: file(media(t.photo)), homeUrl: file(media(t.home || (t.gallery && t.gallery[0]) || '')),
  homeFallback: file('/img/living-1.jpg'), gallery: (t.gallery || []).map(media).map(file)
});

export default function Testimonials() {
  const { file } = useSite(); // the website's built-in photos are served from the database
  const [list, setList] = useState(null);
  useEffect(() => {
    let alive = true;
    api('/testimonials').then((rows) => { if (alive) setList(rows.map((r) => fromDb(r, file))); }).catch(() => { if (alive) setList(REVIEWS); });
    return () => { alive = false; };
  }, [file]);
  const [paused, setPaused] = useState(false);
  const resume = useRef(null);
  // on phones: pause while touching, then carry on 6 seconds later
  const touchEnd = () => { clearTimeout(resume.current); resume.current = setTimeout(() => setPaused(false), 6000); };
  useEffect(() => () => clearTimeout(resume.current), []);
  if (!list) return <div className="tf-marquee rv-loading" aria-busy="true" />;
  if (!list.length) return null;
  const reps = list.length < 5 ? (list.length < 3 ? 3 : 2) : 1; // enough cards to fill wide screens
  const half = Array.from({ length: reps }).flatMap(() => list);
  const track = [...half, ...half];
  return (
    <div className={'tf-marquee' + (paused ? ' is-paused' : '')}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      onTouchStart={() => { clearTimeout(resume.current); setPaused(true); }} onTouchEnd={touchEnd}>
      <div className="tf-track" style={{ animationDuration: `${half.length * SPEED * (CARD_STYLE === 'wide' ? 1.6 : 1)}s` }}>
        {track.map((r, i) => (
          <div className={'tf-slide' + (CARD_STYLE === 'wide' ? ' rv-slide' : '')} key={i}>
            {CARD_STYLE === 'wide' ? <ReviewCard r={r} copy={i >= list.length} /> : <FlipCard r={r} copy={i >= list.length} />}
          </div>
        ))}
      </div>
    </div>
  );
}
