import { useEffect, useMemo, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { api } from '../lib/api.js';
import { useSite, media } from '../lib/site.jsx';
import { videoEmbed } from '../lib/video.js';
import { PHOTOS } from './Lists.jsx';
import { Link, useLocation } from 'react-router-dom';
import { ROOM_TYPES } from '../lib/galleryTypes.js';

// Gallery page grid: photos and videos added in Admin → Gallery (newest first),
// followed by the website's original photos (can be switched off in Admin → Gallery).
// Click any tile to open it large; videos play in the same window.
const CATS = [['all', 'Every room'], ['bedroom', 'Bedrooms'], ['living', 'Living rooms'], ['kitchen', 'Kitchens'], ['wardrobe', 'Wardrobes'], ['commercial', 'Commercial'], ['factory', 'Factory'], ['other', 'Other spaces'], ['video', 'Videos']];
// Grid layout (Dec 2026): 'masonry' (photos keep their own shape, Pinterest-style), 'mosaic' (big + small
// tiles), 'cards' (large photos with the caption underneath); '' = previous even grid.
// also 'showcase' (one big photo + thumbnails), 'rows' (a sliding row per room), 'dark' (dark background).
// Preview: /gallery?gstyle=masonry | mosaic | cards | showcase | rows | dark | old
// filters in a column on the left, photos on the right (true, Dec 2026); false = filters above the photos (previous)
const GG_SIDE = true;
const GALLERY_STYLE = 'showcase'; // chosen Dec 2026 (previous: '' = even grid)
const Play = () => <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z" /></svg>;

export default function GalleryGrid() {
  const { img, t } = useSite();
  const [items, setItems] = useState([]);
  const [f, setF] = useState('all');
  const [sub, setSub] = useState(''); // type inside the room (e.g. L-shaped kitchen)
  const [open, setOpen] = useState(null);
  const [big, setBig] = useState(0); // showcase layout: the photo shown large
  useEffect(() => { setBig(0); }, [f, sub]); // new filter → start from its first photo
  const gq = new URLSearchParams(useLocation().search).get('gstyle');
  const gstyle = gq === 'old' ? '' : (['masonry', 'mosaic', 'cards', 'showcase', 'rows', 'dark'].includes(gq) ? gq : GALLERY_STYLE);
  useEffect(() => {
    let alive = true;
    api('/gallery').then((r) => { if (alive) setItems(Array.isArray(r) ? r : []); }).catch(() => {});
    return () => { alive = false; };
  }, []);

  const all = useMemo(() => {
    const own = items.map((x) => {
      const v = x.kind === 'video' ? (videoEmbed(x.link) || (x.src ? { kind: 'video', src: media(x.src) } : null)) : null;
      return { key: `g${x.id}`, kind: x.kind, cat: x.category, sub: x.subtype || '', title: x.title, src: media(x.src), poster: media(x.poster) || (v && v.thumb) || '', v };
    }).filter((x) => x.kind === 'photo' ? x.src : x.v);
    const builtIn = t('gallery.showBuiltIn') === 'no' ? [] : PHOTOS.map((p) => ({ key: p.file, kind: 'photo', cat: p.type, sub: p.sub || '', title: p.caption, src: img(`gallery.${p.file}`, `/img/${p.file}.jpg`) }));
    return [...own, ...builtIn];
  }, [items, img, t]);
  const tabs = CATS.filter(([k]) => k === 'all' || all.some((x) => (k === 'video' ? x.kind === 'video' : x.cat === k)));
  const inRoom = all.filter((x) => f === 'all' || (f === 'video' ? x.kind === 'video' : x.cat === f));
  const list = sub ? inRoom.filter((x) => x.sub === sub) : inRoom;
  const types = ROOM_TYPES[f] || [];
  const count = (k) => inRoom.filter((x) => x.sub === k).length;
  const pickRoom = (k) => { setF(k); setSub(''); };

  return (
    <>
      <div className={GG_SIDE ? 'gg-layout' : 'gg-flat'}>
      <aside className="gg-side" aria-label="Gallery filters">
      {GG_SIDE && <p className="gg-side-title">Browse by room</p>}
      <div className="tabs gg-tabs" role="group" aria-label="Filter gallery">
        {tabs.map(([k, label]) => <button key={k} type="button" aria-pressed={f === k} onClick={() => pickRoom(k)}>{label}</button>)}
      </div>
      {types.length > 0 && (
        <div className="gg-types" role="group" aria-label="Types">
          <button type="button" aria-pressed={!sub} onClick={() => setSub('')}>All {(CATS.find((c) => c[0] === f) || [, ''])[1].toLowerCase()}<i>{inRoom.length}</i></button>
          {types.map(([k, label]) => (
            <button key={k} type="button" aria-pressed={sub === k} onClick={() => setSub(k)}>{label}<i>{count(k)}</i></button>
          ))}
        </div>
      )}
      </aside>
      <div className="gg-main">
      {gstyle === 'showcase' && list.length > 0 && (() => {
        const k = Math.min(big, list.length - 1); const x = list[k];
        return (
          <div className="gg-show">
            <button type="button" className="gg-show-main" onClick={() => setOpen(x)} aria-label={`Open ${x.title || 'photo'}`}>
              {x.kind === 'photo' ? <img key={x.key} src={x.src} alt={x.title || ''} /> : (x.poster ? <img key={x.key} src={x.poster} alt="" /> : <span className="gg-noposter" />)}
              {x.kind === 'video' && <span className="gg-play"><Play /></span>}
              <span className="gg-show-cap"><small>{(CATS.find((c) => c[0] === x.cat) || [, 'Interior'])[1]}</small>{x.title || 'Deeraj Interiors project'}</span>
            </button>
            <div className="gg-show-nav">
              <button type="button" onClick={() => setBig((k - 1 + list.length) % list.length)} aria-label="Previous photo">‹</button>
              <span>{k + 1} / {list.length}</span>
              <button type="button" onClick={() => setBig((k + 1) % list.length)} aria-label="Next photo">›</button>
            </div>
            <div className="gg-show-thumbs">
              {list.map((t, i) => (
                <button key={t.key} type="button" className={i === k ? 'on' : ''} onClick={() => setBig(i)} aria-label={`Show ${t.title || 'photo'}`}>
                  {t.kind === 'photo' || t.poster ? <img src={t.kind === 'photo' ? t.src : t.poster} alt="" loading="lazy" /> : <span className="gg-noposter" />}
                </button>
              ))}
            </div>
          </div>
        );
      })()}
      {gstyle === 'rows' && (
        <div className="gg-rows">
          {CATS.filter(([c]) => c !== 'all' && c !== 'video' && list.some((x) => x.cat === c)).map(([c, label]) => (
            <div className="gg-row" key={c}>
              <div className="gg-row-head"><h3>{label}</h3><span>{list.filter((x) => x.cat === c).length} photos</span></div>
              <div className="gg-row-list">
                {list.filter((x) => x.cat === c).map((x) => (
                  <button key={x.key} type="button" className="gg-row-item" onClick={() => setOpen(x)} aria-label={`Open ${x.title || 'photo'}`}>
                    {x.kind === 'photo' ? <img src={x.src} alt={x.title || ''} loading="lazy" /> : (x.poster ? <img src={x.poster} alt="" loading="lazy" /> : <span className="gg-noposter" />)}
                    {x.kind === 'video' && <span className="gg-play"><Play /></span>}
                    {x.title && <span className="gg-row-cap">{x.title}</span>}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      {!['showcase', 'rows'].includes(gstyle) && (
      <div className={'gg-grid' + (gstyle ? ` gg-${gstyle}` : '')}>
        {list.map((x) => (
          <button type="button" key={x.key} className={'gg-tile' + (x.kind === 'video' ? ' is-video' : '')} onClick={() => setOpen(x)} aria-label={`${x.kind === 'video' ? 'Play video' : 'Open photo'}${x.title ? ': ' + x.title : ''}`}>
            {x.kind === 'photo' && <img src={x.src} alt={x.title ? `${x.title} by Deeraj Interiors` : 'Interior by Deeraj Interiors'} loading="lazy" />}
            {x.kind === 'video' && <span className="gg-noposter" />}
            {x.kind === 'video' && (x.poster
              ? <img src={x.poster} alt="" loading="lazy" style={{ position: 'relative' }} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              : x.v.kind === 'video' ? <video src={`${x.v.src}#t=0.5`} muted playsInline preload="metadata" style={{ position: 'relative' }} /> : null)}
            {x.kind === 'video' && <span className="gg-play"><Play /></span>}
            {x.title && <span className="cap">{x.title}</span>}
            {gstyle === 'cards' && <span className="gg-card-txt"><small>{(CATS.find((c) => c[0] === x.cat) || [, 'Interior'])[1]}</small><b>{x.title || 'Deeraj Interiors project'}</b></span>}
          </button>
        ))}
      </div>
      )}
      {!list.length && (
        <div className="gg-empty">
          <b>Photos of this type are coming soon</b>
          <span>Meanwhile, see this design in live 3D or ask us for photos of similar homes.</span>
          <div><Link className="btn btn-primary btn-sm" to="/3d-design">View in 3D</Link> <button type="button" className="btn btn-outline btn-sm" onClick={() => window.dispatchEvent(new Event('di:consult'))}>Ask for photos</button></div>
        </div>
      )}
      </div>
      </div>

      <Modal show={!!open} onHide={() => setOpen(null)} size="xl" centered className="gg-modal" aria-label={open && open.title ? open.title : 'Gallery'}>
        <button type="button" className="gg-close" onClick={() => setOpen(null)} aria-label="Close">×</button>
        {open && (
          <div className="gg-view">
            {open.kind === 'photo' && <img src={open.src} alt={open.title || ''} />}
            {open.kind === 'video' && open.v.kind === 'video' && <video src={open.v.src} controls autoPlay playsInline poster={open.poster || undefined} />}
            {open.kind === 'video' && open.v.kind === 'frame' && <div className="gg-frame"><iframe src={open.v.src} title={open.title || 'Video'} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div>}
            {open.title && <p className="gg-cap">{open.title}</p>}
          </div>
        )}
      </Modal>
    </>
  );
}
