import { useEffect, useMemo, useState } from 'react';
import { api, uploadFile } from '../lib/api.js';
import { useToast } from '../components/Toasts.jsx';
import useConfirm from '../components/Confirm.jsx';
import { makeSite, media, TEXT_DEFAULTS, LOCATION_DEFAULTS } from '../lib/site.jsx';
import { IMAGE_SLOTS } from '../lib/siteSlots.js';
import { HERO_SLIDES } from '../components/HeroShowcase.jsx';

// Admin → Website: hero slides, page images, text & contact. Everything is saved in the database
// and shows on the website straight away (visitors see changes within about a minute).

function useSiteData(onAuthError) {
  const notify = useToast();
  const [raw, setRaw] = useState(null);
  const fail = (e) => { if (!onAuthError(e)) notify(e.message, 'danger'); };
  useEffect(() => { api('/admin/site', { auth: true }).then(setRaw).catch((e) => { fail(e); setRaw({ texts: {}, images: {}, slides: null, locations: null, library: {} }); }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const save = async (section, value, msg) => {
    try { const d = await api(`/admin/site/${section}`, { method: 'PUT', auth: true, body: { value } }); setRaw(d); try { localStorage.removeItem('di-site'); } catch (e) { /* ignore */ } notify(msg || 'Saved'); return true; }
    catch (e) { fail(e); return false; }
  };
  const reset = async (section, msg) => {
    try { const d = await api(`/admin/site/${section}`, { method: 'DELETE', auth: true }); setRaw(d); try { localStorage.removeItem('di-site'); } catch (e) { /* ignore */ } notify(msg || 'Back to the original'); return true; }
    catch (e) { fail(e); return false; }
  };
  const upload = async (file, label) => {
    if (!file) return null;
    try { const r = await uploadFile(file); notify(`${label} uploaded`); return r.url; }
    catch (e) { fail(e); return null; }
  };
  return { raw, save, reset, upload, notify };
}

const Spinner = () => <div className="text-center py-5"><span className="spinner-border text-primary" role="status" /></div>;
const Note = () => <p className="small text-secondary mb-4">Changes are saved in the database and appear on the website straight away (visitors may need up to a minute or a page refresh).</p>;

/* ---------------- Hero slides ---------------- */
export function HeroSlidesAdmin({ onAuthError }) {
  const { raw, save, reset, upload, notify } = useSiteData(onAuthError);
  const [confirm, confirmEl] = useConfirm();
  const [list, setList] = useState(null);
  const [busy, setBusy] = useState('');
  const builtIn = (r) => HERO_SLIDES.map((s) => ({ img: (r.library || {})[s.img] || s.img, video: '', title: s.title, tag: s.tag }));
  useEffect(() => { if (raw) setList(Array.isArray(raw.slides) && raw.slides.length ? raw.slides.map((s) => ({ ...s })) : builtIn(raw)); }, [raw]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!list) return <Spinner />;

  const set = (i, patch) => setList((l) => l.map((s, k) => (k === i ? { ...s, ...patch } : s)));
  const move = (i, d) => setList((l) => { const j = i + d; if (j < 0 || j >= l.length) return l; const n = [...l]; [n[i], n[j]] = [n[j], n[i]]; return n; });
  const pick = async (i, file, kind) => {
    if (!file) return;
    if (kind === 'img' && !file.type.startsWith('image/')) { notify('Please choose a photo (JPG, PNG or WebP).', 'danger'); return; }
    if (kind === 'video' && !/^video\/(mp4|webm)$/.test(file.type)) { notify('Please choose an MP4 or WebM video.', 'danger'); return; }
    setBusy(`${kind}-${i}`);
    const u = await upload(file, kind === 'img' ? `Slide ${i + 1} photo` : `Slide ${i + 1} video`);
    if (u) set(i, { [kind]: u });
    setBusy('');
  };
  const remove = async (i) => { if (list.length === 1) { notify('Keep at least one slide.', 'danger'); return; } if (await confirm({ title: 'Remove this slide?', body: 'It is removed when you press Save slides.', ok: 'Remove', danger: true })) setList((l) => l.filter((_, k) => k !== i)); };
  const doSave = async () => {
    const miss = list.findIndex((s) => !s.img);
    if (miss >= 0) { notify(`Slide ${miss + 1}: add a photo.`, 'danger'); return; }
    setBusy('save'); await save('slides', list, 'Hero slides saved'); setBusy('');
  };
  const doReset = async () => { if (await confirm({ title: 'Use the original slides?', body: 'Your slides are replaced by the 5 original project photos.', ok: 'Reset', danger: true })) reset('slides', 'Original hero slides restored'); };

  return (
    <>
      {confirmEl}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
        <h1 className="h3 mb-0">Hero slides</h1>
        <div className="d-flex flex-wrap gap-2">
          <button type="button" className="btn btn-outline-secondary" onClick={doReset}>Reset to original</button>
          <button type="button" className="btn btn-outline-primary" onClick={() => setList((l) => [...l, { img: '', video: '', title: '', tag: '' }])} disabled={list.length >= 12}>+ Add slide</button>
          <button type="button" className="btn btn-primary" onClick={doSave} disabled={!!busy}>{busy === 'save' ? 'Saving…' : 'Save slides'}</button>
        </div>
      </div>
      <p className="small text-secondary mb-1">The big photos that change by themselves at the top of the home page. Use wide photos (landscape, 1600 px or wider). A video is optional and plays instead of the photo.</p>
      <Note />
      <div className="sa-slides">
        {list.map((s, i) => (
          <div className="card border-0 shadow-sm" key={i}>
            <div className="card-body sa-slide">
              <div className="sa-slide-img">
                {s.img ? <img src={media(s.img)} alt={`Slide ${i + 1}`} /> : <span className="text-secondary small">No photo</span>}
                <span className="badge text-bg-dark sa-num">{i + 1}</span>
                {s.video && <span className="badge text-bg-primary sa-vid">▶ Video</span>}
              </div>
              <div className="sa-slide-f">
                <div className="row g-2">
                  <div className="col-sm-7"><label className="form-label small mb-1" htmlFor={`sl-t-${i}`}>Title</label><input id={`sl-t-${i}`} className="form-control" maxLength={120} value={s.title} onChange={(e) => set(i, { title: e.target.value })} placeholder="L-shaped modular kitchen" /></div>
                  <div className="col-sm-5"><label className="form-label small mb-1" htmlFor={`sl-g-${i}`}>Tag</label><input id={`sl-g-${i}`} className="form-control" maxLength={60} value={s.tag} onChange={(e) => set(i, { tag: e.target.value })} placeholder="Kitchen" /></div>
                </div>
                <div className="d-flex flex-wrap gap-2 mt-2">
                  <label className={'btn btn-sm btn-outline-secondary mb-0' + (busy ? ' disabled' : '')}>{busy === `img-${i}` ? 'Uploading…' : s.img ? 'Change photo' : 'Upload photo'}<input type="file" accept="image/*" hidden disabled={!!busy} onChange={(e) => { pick(i, e.target.files[0], 'img'); e.target.value = ''; }} /></label>
                  <label className={'btn btn-sm btn-outline-secondary mb-0' + (busy ? ' disabled' : '')}>{busy === `video-${i}` ? 'Uploading…' : s.video ? 'Change video' : 'Add video'}<input type="file" accept="video/mp4,video/webm" hidden disabled={!!busy} onChange={(e) => { pick(i, e.target.files[0], 'video'); e.target.value = ''; }} /></label>
                  {s.video && <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => set(i, { video: '' })}>Remove video</button>}
                  <span className="flex-grow-1" />
                  <div className="btn-group btn-group-sm" role="group" aria-label="Change order">
                    <button type="button" className="btn btn-outline-secondary" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">↑</button>
                    <button type="button" className="btn btn-outline-secondary" onClick={() => move(i, 1)} disabled={i === list.length - 1} aria-label="Move down">↓</button>
                  </div>
                  <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => remove(i)}>Remove</button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="d-flex justify-content-end mt-3"><button type="button" className="btn btn-primary" onClick={doSave} disabled={!!busy}>{busy === 'save' ? 'Saving…' : 'Save slides'}</button></div>
    </>
  );
}

/* ---------------- Page images ---------------- */
export function PageImagesAdmin({ onAuthError }) {
  const { raw, save, upload, notify } = useSiteData(onAuthError);
  const [busy, setBusy] = useState('');
  const [q, setQ] = useState('');
  const site = useMemo(() => (raw ? makeSite(raw) : null), [raw]);
  if (!raw) return <Spinner />;

  const own = raw.images || {};
  const change = async (key, file, label) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { notify('Please choose a photo (JPG, PNG or WebP).', 'danger'); return; }
    setBusy(key);
    const u = await upload(file, label);
    if (u) await save('images', { ...own, [key]: u }, `${label} changed on the website`);
    setBusy('');
  };
  const back = async (key, label) => { const n = { ...own }; delete n[key]; setBusy(key); await save('images', n, `${label}: original photo restored`); setBusy(''); };

  const s = q.trim().toLowerCase();
  const slots = IMAGE_SLOTS.filter(([g, , label]) => !s || `${g} ${label}`.toLowerCase().includes(s));
  const groups = [...new Set(slots.map((x) => x[0]))];
  const changed = Object.keys(own).length;
  return (
    <>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
        <div><h1 className="h3 mb-1">Page images</h1><p className="small text-secondary mb-0">{IMAGE_SLOTS.length} photos on the website · {changed} changed by you</p></div>
        <input type="search" className="form-control" style={{ maxWidth: 260 }} placeholder="Search: kitchen, footer, team…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search photos" />
      </div>
      <Note />
      {!groups.length && <p className="text-secondary">No photos match your search.</p>}
      {groups.map((g) => (
        <section key={g} className="mb-4">
          <h2 className="h5 mb-3">{g}</h2>
          <div className="sa-grid">
            {slots.filter((x) => x[0] === g).map(([, key, label, def]) => (
              <div className="card border-0 shadow-sm sa-img" key={key}>
                <div className={'sa-img-ph' + (key === 'brand.logoLight' ? ' is-logo' : key.startsWith('brand.') ? ' is-logo is-light' : '')}>
                  <img src={site.img(key, def)} alt={label} loading="lazy" />
                  {own[key] && <span className="badge text-bg-success">Changed</span>}
                  {busy === key && <span className="sa-busy"><span className="spinner-border spinner-border-sm" /></span>}
                </div>
                <div className="card-body p-2">
                  <p className="small mb-2 sa-img-l" title={label}>{label}</p>
                  <div className="d-flex gap-1">
                    <label className={'btn btn-sm btn-outline-primary mb-0 flex-grow-1' + (busy ? ' disabled' : '')}>Change<input type="file" accept="image/*" hidden disabled={!!busy} onChange={(e) => { change(key, e.target.files[0], label); e.target.value = ''; }} /></label>
                    {own[key] && <button type="button" className="btn btn-sm btn-outline-secondary" disabled={!!busy} onClick={() => back(key, label)} title="Use the original photo">Reset</button>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

/* ---------------- Online Store banner photos (shown in Admin → Store settings) ---------------- */
// Same photos as Page images → "Online Store page"; changing them here or there is the same thing.
const STORE_BANNER_SLOTS = [
  ['store.banner.1', 'Large photo (left)', '/img/franchise-decor-hd.jpg', 'Wide photo, about 1600 × 1000. The text sits on the left.'],
  ['store.banner.2', 'Top-right photo', '/img/franchise-lounge-hd.jpg', 'About 1000 × 700. The text sits at the bottom.'],
  ['store.banner.3', 'Bottom-right photo', '/img/franchise-sofa-hd.jpg', 'About 1000 × 700. The text sits at the bottom.']
];
export function StoreBannerPhotos({ onAuthError }) {
  const { raw, save, upload, notify } = useSiteData(onAuthError);
  const [busy, setBusy] = useState('');
  const site = useMemo(() => (raw ? makeSite(raw) : null), [raw]);
  if (!raw) return <div className="small text-secondary">Loading photos…</div>;
  const own = raw.images || {};
  const change = async (key, file, label) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { notify('Please choose a photo (JPG, PNG or WebP).', 'danger'); return; }
    if (file.size > 10 * 1024 * 1024) { notify('The photo is larger than 10 MB.', 'danger'); return; } // previous: 5 MB
    setBusy(key);
    const u = await upload(file, `Store banner – ${label}`);
    if (u) await save('images', { ...own, [key]: u }, `Store banner – ${label} changed`);
    setBusy('');
  };
  const back = async (key, label) => { const n = { ...own }; delete n[key]; setBusy(key); await save('images', n, `Store banner – ${label}: original photo restored`); setBusy(''); };
  return (
    <div className="sbp">
      <h3 className="h6 mb-1">Banner photos</h3>
      <p className="small text-secondary mb-2">The three photos at the top of the Online Store page. JPG or WebP, up to 10 MB.</p>
      <div className="sbp-grid">
        {STORE_BANNER_SLOTS.map(([key, label, def, tip], i) => (
          <div className={'sbp-item' + (i === 0 ? ' is-lg' : '')} key={key}>
            <div className="sbp-ph">
              <img src={site.img(key, def)} alt={label} />
              {own[key] && <span className="badge text-bg-success">Changed</span>}
              {busy === key && <span className="sa-busy"><span className="spinner-border spinner-border-sm" /></span>}
            </div>
            <b className="small d-block mt-1">{label}</b>
            <small className="text-secondary d-block">{tip}</small>
            <div className="d-flex gap-1 mt-1">
              <label className={'btn btn-sm btn-outline-primary mb-0 flex-grow-1' + (busy ? ' disabled' : '')}>Change photo<input type="file" accept="image/*" hidden disabled={!!busy} onChange={(e) => { change(key, e.target.files[0], label); e.target.value = ''; }} /></label>
              {own[key] && <button type="button" className="btn btn-sm btn-outline-secondary" disabled={!!busy} onClick={() => back(key, label)} title="Use the original photo">Reset</button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Online Store banner text (shown in Admin → Settings) ---------------- */
// Saved with the website texts. An empty box = the automatic text shown in grey.
const SB_KEYS = ['store.b.showTag', 'store.b.tag', 'store.b.title', 'store.b.text', 'store.b.btn', 'store.b.cat',
  'store.b.t2.cat', 'store.b.t2.title', 'store.b.t2.text', 'store.b.t2.btn', 'store.b.t3.cat', 'store.b.t3.title', 'store.b.t3.text', 'store.b.t3.btn'];
export function StoreBannerText({ onAuthError }) {
  const { raw, save } = useSiteData(onAuthError);
  const [f, setF] = useState(null);
  const [cats, setCats] = useState([]);
  const [busy, setBusy] = useState(false);
  useEffect(() => { api('/categories').then((c) => setCats(Array.isArray(c) ? c : [])).catch(() => {}); }, []);
  useEffect(() => { if (raw) setF(Object.fromEntries(SB_KEYS.map((k) => [k, (raw.texts || {})[k] || '']))); }, [raw]);
  if (!f) return <div className="small text-secondary">Loading…</div>;
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.type === 'checkbox' ? (e.target.checked ? '' : 'no') : e.target.value }));
  const doSave = async () => {
    setBusy(true);
    const next = { ...(raw.texts || {}) };
    for (const k of SB_KEYS) { if (f[k].trim()) next[k] = f[k].trim(); else delete next[k]; }
    await save('texts', next, 'Store banner text saved. The store updates within a minute.');
    setBusy(false);
  };
  const clearAll = () => setF(Object.fromEntries(SB_KEYS.map((k) => [k, ''])));
  const In = ({ k, label, ph, max = 120 }) => ( // called as a function so typing keeps focus
    <div className="mb-2"><label className="form-label small mb-1" htmlFor={`sbt-${k}`}>{label}</label>
      <input id={`sbt-${k}`} className="form-control form-control-sm" maxLength={max} value={f[k]} onChange={set(k)} placeholder={ph} /></div>
  );
  const Cat = ({ k, label, auto }) => ( // called as a function
    <div className="mb-2"><label className="form-label small mb-1" htmlFor={`sbt-${k}`}>{label}</label>
      <select id={`sbt-${k}`} className="form-select form-select-sm" value={f[k]} onChange={set(k)}>
        <option value="">{auto}</option>
        {cats.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
      </select></div>
  );
  return (
    <div className="sbt">
      <h3 className="h6 mb-1">Banner text</h3>
      <p className="small text-secondary mb-3">Leave a box empty to use the automatic text (shown in grey). Prices and discounts in the automatic text come from your products.</p>
      <div className="row g-3">
        <div className="col-lg-6">
          <div className="sbt-box">
            <b className="small d-block mb-2">Large tile (left)</b>
            <div className="form-check form-switch mb-2"><input id="sbt-showtag" className="form-check-input" type="checkbox" role="switch" checked={f['store.b.showTag'] !== 'no'} onChange={set('store.b.showTag')} /><label className="form-check-label small" htmlFor="sbt-showtag">Show the offer badge</label></div>
            {In({ k: 'store.b.tag', label: 'Offer badge', ph: 'Automatic: Up to 25% off', max: 40 })}
            {In({ k: 'store.b.title', label: 'Heading', ph: 'Décor that completes your home', max: 80 })}
            {In({ k: 'store.b.text', label: 'Line under the heading', ph: 'Designer-picked pieces, delivered across Hyderabad.', max: 160 })}
            {In({ k: 'store.b.btn', label: 'Button', ph: 'Shop now', max: 30 })}
            {Cat({ k: 'store.b.cat', label: 'Button opens', auto: 'All products' })}
          </div>
        </div>
        {[['t2', 'Top-right tile'], ['t3', 'Bottom-right tile']].map(([k, name], i) => (
          <div className="col-md-6 col-lg-3" key={k}>
            <div className="sbt-box">
              <b className="small d-block mb-2">{name}</b>
              {Cat({ k: `store.b.${k}.cat`, label: 'Category it opens', auto: `Automatic (${i === 0 ? 'first' : 'second'} category)` })}
              {In({ k: `store.b.${k}.title`, label: 'Title', ph: 'Automatic: category name', max: 40 })}
              {In({ k: `store.b.${k}.text`, label: 'Line under the title', ph: 'Automatic: Up to 24% off · from ₹2,499', max: 80 })}
              {In({ k: `store.b.${k}.btn`, label: 'Link text', ph: 'Shop now', max: 30 })}
            </div>
          </div>
        ))}
      </div>
      <div className="d-flex flex-wrap gap-2 justify-content-end mt-3">
        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={clearAll} disabled={busy}>Clear all (automatic text)</button>
        <a className="btn btn-sm btn-outline-primary" href="/store" target="_blank" rel="noopener noreferrer">View store</a>
        <button type="button" className="btn btn-sm btn-primary" onClick={doSave} disabled={busy}>{busy ? 'Saving…' : 'Save banner text'}</button>
      </div>
    </div>
  );
}

/* ---------------- Text & contact ---------------- */
const FIELDS = [
  ['Home page – top section', [
    ['hero.title', 'Heading, first line'], ['hero.with', 'Heading, second line (before the highlight)'], ['hero.highlight', 'Highlighted words (gold)'],
    ['hero.services', 'Services line (one per line)', 'area'], ['hero.tagline', 'Tagline (one sentence per line)', 'area']
  ]],
  ['Home page – numbers bar', [
    ['stat1.value', 'Number 1'], ['stat1.label', 'Number 1 text'], ['stat2.value', 'Number 2'], ['stat2.label', 'Number 2 text'], ['stat3.value', 'Number 3'], ['stat3.label', 'Number 3 text']
  ]],
  ['Contact', [
    ['phone', 'Phone (shown on the Contact page)'], ['email', 'Email'], ['whatsapp', 'WhatsApp number with country code, digits only (all WhatsApp buttons)']
  ]],
  ['Modular Factory page', [
    ['factory.videoUrl', 'Factory video – Google Drive or YouTube link (Drive: share as "Anyone with the link"; empty = video hidden)']
  ]],
  ['Franchise page', [
    ['franchise.formUrl', 'Google Form link for the "Scan here" QR code (empty = QR hidden)']
  ]],
  // moved to its own screen (Admin → Website → Festival offer):
  //   ['Festival offer popup (home page) – poster: Page images → "Festival offer"', [
  //     ['offer.show', 'Show the offer popup? Type no to switch it off, leave empty to show it'],
  //     ['offer.tag', 'Offer name (e.g. Christmas offer, Sankranti offer)'], ['offer.title', 'Offer in one line (read by search engines and screen readers)'],
  //     ['offer.btn', 'Button text (opens the free consultation form)'], ['offer.phones', 'Phone number(s) for "Call now", separated by commas']
  //   ]],

  ['Social media (empty = icon hidden)', [
    ['social.instagram', 'Instagram link'], ['social.facebook', 'Facebook link'], ['social.youtube', 'YouTube link'], ['social.linkedin', 'LinkedIn link']
  ]]
];

export function SiteTextAdmin({ onAuthError }) {
  const { raw, save, reset, notify } = useSiteData(onAuthError);
  const [confirm, confirmEl] = useConfirm();
  const [f, setF] = useState(null);
  const [locs, setLocs] = useState(null);
  const [busy, setBusy] = useState('');
  useEffect(() => {
    if (!raw) return;
    setF({ ...TEXT_DEFAULTS, ...(raw.texts || {}) });
    setLocs((Array.isArray(raw.locations) && raw.locations.length ? raw.locations : LOCATION_DEFAULTS).map((l) => ({ ...l })));
  }, [raw]);
  if (!f || !locs) return <Spinner />;

  const saveTexts = async (e) => {
    e.preventDefault();
    if (!f['hero.title'].trim()) { notify('Enter the heading.', 'danger'); return; }
    setBusy('texts'); await save('texts', f, 'Text & contact saved'); setBusy('');
  };
  const setL = (i, patch) => setLocs((l) => l.map((x, k) => (k === i ? { ...x, ...patch } : x)));
  const moveL = (i, d) => setLocs((l) => { const j = i + d; if (j < 0 || j >= l.length) return l; const n = [...l]; [n[i], n[j]] = [n[j], n[i]]; return n; });
  const saveLocs = async () => {
    const miss = locs.findIndex((l) => !l.name.trim());
    if (miss >= 0) { notify(`Location ${miss + 1}: enter a name.`, 'danger'); return; }
    setBusy('locs'); await save('locations', locs, 'Locations saved'); setBusy('');
  };

  return (
    <>
      {confirmEl}
      <h1 className="h3 mb-2">Text &amp; contact</h1>
      <Note />
      <form onSubmit={saveTexts} noValidate>
        <div className="row g-3">
          {FIELDS.map(([title, fields]) => (
            <div className="col-xl-6" key={title}>
              <div className="card border-0 shadow-sm h-100"><div className="card-body">
                <h2 className="h6 mb-3">{title}</h2>
                <div className="row g-2">
                  {fields.map(([k, label, type]) => (
                    <div className={type === 'area' || !/^stat/.test(k) ? 'col-12' : 'col-6'} key={k}>
                      <label className="form-label small mb-1" htmlFor={`tx-${k}`}>{label}</label>
                      {type === 'area'
                        ? <textarea id={`tx-${k}`} className="form-control" rows={k === 'hero.services' ? 4 : 2} value={f[k] || ''} onChange={(e) => setF((x) => ({ ...x, [k]: e.target.value }))} />
                        : <input id={`tx-${k}`} className="form-control" value={f[k] || ''} onChange={(e) => setF((x) => ({ ...x, [k]: e.target.value }))} inputMode={k === 'whatsapp' ? 'numeric' : undefined} type={k.startsWith('social.') ? 'url' : k === 'email' ? 'email' : 'text'} placeholder={k.startsWith('social.') ? 'https://' : undefined} />}
                    </div>
                  ))}
                </div>
              </div></div>
            </div>
          ))}
        </div>
        <div className="d-flex flex-wrap gap-2 justify-content-end mt-3">
          <button type="button" className="btn btn-outline-secondary" onClick={async () => { if (await confirm({ title: 'Use the original text?', body: 'All text and contact details on this page go back to the original wording.', ok: 'Reset', danger: true })) reset('texts', 'Original text restored'); }}>Reset to original</button>
          <button type="submit" className="btn btn-primary" disabled={!!busy}>{busy === 'texts' ? 'Saving…' : 'Save text & contact'}</button>
        </div>
      </form>

      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-5 mb-2">
        <h2 className="h5 mb-0">Experience centres &amp; factory</h2>
        <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setLocs((l) => [...l, { name: '', address: '', phone: '', map: '' }])} disabled={locs.length >= 10}>+ Add location</button>
      </div>
      <p className="small text-secondary">Shown in the footer and on the Contact page.</p>
      <div className="row g-3">
        {locs.map((l, i) => (
          <div className="col-lg-6 col-xxl-4" key={i}>
            <div className="card border-0 shadow-sm h-100"><div className="card-body">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <b className="small">Location {i + 1}</b>
                <div className="d-flex gap-1">
                  <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => moveL(i, -1)} disabled={i === 0} aria-label="Move up">↑</button>
                  <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => moveL(i, 1)} disabled={i === locs.length - 1} aria-label="Move down">↓</button>
                  <button type="button" className="btn btn-sm btn-outline-danger" onClick={async () => { if (locs.length === 1) { notify('Keep at least one location.', 'danger'); return; } if (await confirm({ title: 'Remove this location?', body: 'It is removed when you press Save locations.', ok: 'Remove', danger: true })) setLocs((x) => x.filter((_, k) => k !== i)); }}>Remove</button>
                </div>
              </div>
              <label className="form-label small mb-1" htmlFor={`lc-n-${i}`}>Name</label>
              <input id={`lc-n-${i}`} className="form-control mb-2" value={l.name} onChange={(e) => setL(i, { name: e.target.value })} />
              <label className="form-label small mb-1" htmlFor={`lc-a-${i}`}>Address</label>
              <textarea id={`lc-a-${i}`} className="form-control mb-2" rows={2} value={l.address} onChange={(e) => setL(i, { address: e.target.value })} />
              <div className="row g-2">
                <div className="col-sm-5"><label className="form-label small mb-1" htmlFor={`lc-p-${i}`}>Phone</label><input id={`lc-p-${i}`} className="form-control" value={l.phone} onChange={(e) => setL(i, { phone: e.target.value })} /></div>
                <div className="col-sm-7"><label className="form-label small mb-1" htmlFor={`lc-m-${i}`}>Google Maps link</label><input id={`lc-m-${i}`} className="form-control" type="url" value={l.map} onChange={(e) => setL(i, { map: e.target.value })} placeholder="https://maps.google.com/…" /></div>
              </div>
            </div></div>
          </div>
        ))}
      </div>
      <div className="d-flex justify-content-end mt-3"><button type="button" className="btn btn-primary" onClick={saveLocs} disabled={!!busy}>{busy === 'locs' ? 'Saving…' : 'Save locations'}</button></div>
    </>
  );
}

/* ---------------- Commercial Projects – sector videos (Admin → Website → Commercial videos) ---------------- */
// One video per sector card on the Commercial Projects page. Upload an MP4/WebM (up to 60 MB; plays muted
// on a loop) or paste a YouTube / Google Drive link (plays when the visitor taps it). Saved with the website texts.
const CP_SECTORS = ['Hospitals & Clinics', 'Colleges & Universities', 'Schools', 'Corporate Offices', 'Retail & Showrooms', 'Restaurants & Cafés', 'Hotels & Guest Houses', 'Banks & Institutions'];
export function CommercialVideosAdmin({ onAuthError }) {
  const { raw, save, upload, notify } = useSiteData(onAuthError);
  const [busy, setBusy] = useState('');
  const [links, setLinks] = useState({});
  if (!raw) return <Spinner />;
  const texts = raw.texts || {};
  const key = (i) => `commercial.video.${i + 1}`;
  const put = async (i, value, msg) => {
    const next = { ...texts };
    if (value) next[key(i)] = value; else delete next[key(i)];
    setBusy(key(i));
    const ok = await save('texts', next, msg);
    if (ok) setLinks((l) => ({ ...l, [i]: '' }));
    setBusy('');
  };
  const pick = async (i, file) => {
    if (!file) return;
    if (!/^video\/(mp4|webm)$/.test(file.type)) { notify('Please choose an MP4 or WebM video.', 'danger'); return; }
    if (file.size > 60 * 1024 * 1024) { notify('The video is larger than 60 MB. Compress it or use a YouTube link.', 'danger'); return; }
    setBusy(key(i));
    const u = await upload(file, `${CP_SECTORS[i]} video`);
    setBusy('');
    if (u) await put(i, u, `${CP_SECTORS[i]} video added to the website`);
  };
  const addLink = (i) => {
    const v = (links[i] || '').trim();
    if (!/^https:\/\/(www\.)?(youtube\.com|youtu\.be|m\.youtube\.com|drive\.google\.com)\//i.test(v)) { notify('Paste a YouTube or Google Drive video link (starting with https://).', 'danger'); return; }
    put(i, v, `${CP_SECTORS[i]} video link saved`);
  };
  const kind = (v) => (!v ? '' : /^\/uploads\/|\/uploads\//.test(v) ? 'Uploaded video' : /youtu/.test(v) ? 'YouTube link' : /drive\.google/.test(v) ? 'Google Drive link' : 'Video link');
  return (
    <>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
        <div>
          <h1 className="h3 mb-1">Commercial videos</h1>
          <p className="small text-secondary mb-0">A video for each sector card on the Commercial Projects page · {CP_SECTORS.filter((_, i) => texts[key(i)]).length} of {CP_SECTORS.length} added</p>
        </div>
        <a className="btn btn-outline-primary" href="/commercial-projects#commercial-sectors" target="_blank" rel="noopener noreferrer">View page</a>
      </div>
      <p className="small text-secondary mb-4">Upload an MP4 or WebM file (up to 60 MB, it plays silently on a loop) or paste a YouTube or Google Drive link (it plays when the visitor taps it). Without a video, the card shows its photo from Page images → "Commercial Projects page".</p>
      <div className="row g-3">
        {CP_SECTORS.map((name, i) => {
          const v = texts[key(i)] || '';
          const isBusy = busy === key(i);
          return (
            <div className="col-md-6 col-xl-4" key={name}>
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <b>{name}</b>
                    {v ? <span className="badge text-bg-success">{kind(v)}</span> : <span className="badge text-bg-light">No video</span>}
                  </div>
                  {v && /\/uploads\//.test(v) && <video className="w-100 rounded mb-2" style={{ aspectRatio: '4 / 3', objectFit: 'cover', background: '#0f1822' }} src={media(v)} muted controls playsInline preload="metadata" />}
                  {v && !/\/uploads\//.test(v) && <p className="small text-break mb-2"><a href={v} target="_blank" rel="noopener noreferrer">{v}</a></p>}
                  <div className="d-flex flex-wrap gap-1 mb-2">
                    <label className={'btn btn-sm btn-outline-primary mb-0 flex-grow-1' + (busy ? ' disabled' : '')}>
                      {isBusy ? 'Uploading…' : v ? 'Upload new video' : 'Upload video'}
                      <input type="file" accept="video/mp4,video/webm" hidden disabled={!!busy} onChange={(e) => { pick(i, e.target.files[0]); e.target.value = ''; }} />
                    </label>
                    {v && <button type="button" className="btn btn-sm btn-outline-danger" disabled={!!busy} onClick={() => put(i, '', `${name} video removed`)}>Remove</button>}
                  </div>
                  <div className="input-group input-group-sm">
                    <input type="url" className="form-control" placeholder="or paste a YouTube link" aria-label={`${name} – YouTube or Google Drive link`} value={links[i] || ''} onChange={(e) => setLinks((l) => ({ ...l, [i]: e.target.value }))} disabled={!!busy} />
                    <button type="button" className="btn btn-outline-secondary" disabled={!!busy || !(links[i] || '').trim()} onClick={() => addLink(i)}>Save link</button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

/* ---------------- About page – two videos in the top section (Admin → Website → About videos) ---------------- */
// Upload an MP4/WebM (up to 60 MB, plays muted on a loop) or paste a Google Drive / YouTube / direct .mp4 link.
// With no videos the About page shows the live 3D wardrobe as before.
const ABOUT_VIDEOS = [['about.video.1', 'Left video'], ['about.video.2', 'Right video']];
export function AboutVideosAdmin({ onAuthError }) {
  const { raw, save, upload, notify } = useSiteData(onAuthError);
  const [busy, setBusy] = useState('');
  const [links, setLinks] = useState({});
  const [caps, setCaps] = useState(null); // caption + caption style per video
  const site = useMemo(() => (raw ? makeSite(raw) : null), [raw]);
  useEffect(() => { if (raw && !caps) { const tx = raw.texts || {}; setCaps(Object.fromEntries(ABOUT_VIDEOS.map(([k]) => [k, { caption: tx[`${k}.caption`] || '', tag: tx[`${k}.tag`] || '' }]))); } }, [raw]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!raw || !caps) return <Spinner />;
  const texts = raw.texts || {};
  const own = raw.images || {};
  const saveCap = async (k, label) => {
    const next = { ...texts };
    const c = caps[k];
    if (c.caption.trim()) next[`${k}.caption`] = c.caption.trim(); else delete next[`${k}.caption`];
    if (c.tag) next[`${k}.tag`] = c.tag; else delete next[`${k}.tag`];
    setBusy(k + '.cap'); await save('texts', next, `About page – ${label.toLowerCase()} caption saved`); setBusy('');
  };
  const pickCover = async (k, label, file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { notify('Please choose a photo (JPG, PNG or WebP).', 'danger'); return; }
    if (file.size > 10 * 1024 * 1024) { notify('The photo is larger than 10 MB.', 'danger'); return; }
    setBusy(k + '.poster');
    const u = await upload(file, `${label} cover photo`);
    if (u) await save('images', { ...own, [`${k}.poster`]: u }, `About page – ${label.toLowerCase()} cover photo changed`);
    setBusy('');
  };
  const resetCover = async (k, label) => { const n = { ...own }; delete n[`${k}.poster`]; setBusy(k + '.poster'); await save('images', n, `About page – ${label.toLowerCase()} cover photo reset`); setBusy(''); };
  const put = async (k, value, msg) => {
    const next = { ...texts };
    if (value) next[k] = value; else delete next[k];
    setBusy(k);
    const ok = await save('texts', next, msg);
    if (ok) setLinks((l) => ({ ...l, [k]: '' }));
    setBusy('');
  };
  const pick = async (k, label, file) => {
    if (!file) return;
    if (!/^video\/(mp4|webm)$/.test(file.type)) { notify('Please choose an MP4 or WebM video.', 'danger'); return; }
    if (file.size > 60 * 1024 * 1024) { notify('The video is larger than 60 MB. Compress it or use a Google Drive / YouTube link.', 'danger'); return; }
    setBusy(k);
    const u = await upload(file, label);
    setBusy('');
    if (u) await put(k, u, `About page – ${label.toLowerCase()} added`);
  };
  const addLink = (k, label) => {
    const v = (links[k] || '').trim();
    const ok = /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//i.test(v)
      || /^https:\/\/drive\.google\.com\/(file\/d\/|open\?id=|uc\?)/i.test(v)
      || /^https:\/\/\S+\.(mp4|webm)(\?\S*)?$/i.test(v);
    if (!ok) { notify('Paste a Google Drive video link (…/file/d/…), a YouTube link or a direct .mp4 link.', 'danger'); return; }
    put(k, v, `About page – ${label.toLowerCase()} link saved`);
  };
  const kind = (v) => (!v ? '' : /\/uploads\//.test(v) ? 'Uploaded video' : /youtu/.test(v) ? 'YouTube link' : /drive\.google/.test(v) ? 'Google Drive link' : 'Direct video link');
  const count = ABOUT_VIDEOS.filter(([k]) => texts[k]).length;
  return (
    <>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
        <div>
          <h1 className="h3 mb-1">About videos</h1>
          <p className="small text-secondary mb-0">Two videos side by side at the top of the About Us page · {count} of 2 added{count ? '' : ' (the live 3D wardrobe shows until you add one)'}</p>
        </div>
        <a className="btn btn-outline-primary" href="/about" target="_blank" rel="noopener noreferrer">View page</a>
      </div>
      <p className="small text-secondary mb-4">
        Upload an MP4 or WebM file (up to 60 MB) or paste a Google Drive, YouTube or direct .mp4 link. Each video shows as a card with its cover photo, caption and a big play button;
        visitors press play (with sound) and get play / pause, next, volume and full-screen buttons. Google Drive and YouTube videos open their own player inside the card.
        In Google Drive, set sharing to "Anyone with the link". Wide (landscape) videos fit the cards best.
      </p>
      <div className="row g-3">
        {ABOUT_VIDEOS.map(([k, label]) => {
          const v = texts[k] || '';
          return (
            <div className="col-lg-6" key={k}>
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <b>{label}</b>
                    {v ? <span className="badge text-bg-success">{kind(v)}</span> : <span className="badge text-bg-light">No video</span>}
                  </div>
                  {v && /\/uploads\/|\.(mp4|webm)(\?|$)/i.test(v) && <video className="w-100 rounded mb-2" style={{ aspectRatio: '5 / 4', objectFit: 'cover', background: '#0f1822' }} src={media(v)} muted controls playsInline preload="metadata" />}
                  {v && !/\/uploads\/|\.(mp4|webm)(\?|$)/i.test(v) && <p className="small text-break mb-2"><a href={v} target="_blank" rel="noopener noreferrer">{v}</a></p>}
                  <div className="d-flex flex-wrap gap-1 mb-2">
                    <label className={'btn btn-sm btn-outline-primary mb-0 flex-grow-1' + (busy ? ' disabled' : '')}>
                      {busy === k ? 'Uploading…' : v ? 'Upload new video' : 'Upload video'}
                      <input type="file" accept="video/mp4,video/webm" hidden disabled={!!busy} onChange={(e) => { pick(k, label, e.target.files[0]); e.target.value = ''; }} />
                    </label>
                    {v && <button type="button" className="btn btn-sm btn-outline-danger" disabled={!!busy} onClick={() => put(k, '', `About page – ${label.toLowerCase()} removed`)}>Remove</button>}
                  </div>
                  <div className="input-group input-group-sm">
                    <input type="url" className="form-control" placeholder="or paste a Google Drive / YouTube / .mp4 link" aria-label={`${label} – video link`} value={links[k] || ''} onChange={(e) => setLinks((l) => ({ ...l, [k]: e.target.value }))} disabled={!!busy} />
                    <button type="button" className="btn btn-outline-secondary" disabled={!!busy || !(links[k] || '').trim()} onClick={() => addLink(k, label)}>Save link</button>
                  </div>
                  <hr className="my-3" />
                  <label className="form-label small mb-1" htmlFor={`avc-${k}`}>Caption on the video</label>
                  <input id={`avc-${k}`} className="form-control form-control-sm mb-2" maxLength={90} value={caps[k].caption} placeholder={k.endsWith('1') ? 'About Deeraj Interiors — Precision Design Experts' : 'Live 3D — built panel by panel'} onChange={(e) => setCaps((c) => ({ ...c, [k]: { ...c[k], caption: e.target.value } }))} />
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                    <select className="form-select form-select-sm" style={{ maxWidth: 300 }} aria-label="Caption style" value={caps[k].tag} onChange={(e) => setCaps((c) => ({ ...c, [k]: { ...c[k], tag: e.target.value } }))}>
                      <option value="">Automatic style ({k.endsWith('1') ? 'plain text' : 'white tag with red dot'})</option>
                      <option value="no">Plain white text</option>
                      <option value="yes">White tag with red dot</option>
                    </select>
                    <button type="button" className="btn btn-sm btn-primary" disabled={!!busy} onClick={() => saveCap(k, label)}>{busy === k + '.cap' ? 'Saving…' : 'Save caption'}</button>
                  </div>
                  <small className="text-secondary d-block mb-3">Empty = the grey text. Type - (a dash) to show no caption.</small>
                  <b className="small d-block mb-1">Cover photo (shown before the video plays)</b>
                  <div className="d-flex align-items-center gap-2">
                    <img src={site.img(`${k}.poster`, k.endsWith('1') ? '/img/living-1.jpg' : '/img/kitchen-2.jpg')} alt="" style={{ width: 96, aspectRatio: '5 / 4', objectFit: 'cover', borderRadius: 8 }} />
                    <label className={'btn btn-sm btn-outline-primary mb-0' + (busy ? ' disabled' : '')}>{busy === k + '.poster' ? 'Uploading…' : 'Change cover'}<input type="file" accept="image/*" hidden disabled={!!busy} onChange={(e) => { pickCover(k, label, e.target.files[0]); e.target.value = ''; }} /></label>
                    {own[`${k}.poster`] && <button type="button" className="btn btn-sm btn-outline-secondary" disabled={!!busy} onClick={() => resetCover(k, label)}>Reset</button>}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

/* ---------------- Festival offer (Admin → Website → Festival offer) ---------------- */
// One poster that pops up when the home page opens. Upload a new poster for each festival,
// switch it on/off, or delete it when the festival is over (then nothing pops up until the next poster).
// Saved with the website photos (offer.poster) and texts (offer.show, offer.tag, offer.btn, offer.phones).
export function FestivalOfferAdmin({ onAuthError }) {
  const { raw, save, upload, notify } = useSiteData(onAuthError);
  const [confirm, confirmEl] = useConfirm();
  const [busy, setBusy] = useState('');
  const [f, setF] = useState(null);
  const site = useMemo(() => (raw ? makeSite(raw) : null), [raw]);
  useEffect(() => { if (raw && !f) { const tx = raw.texts || {}; setF({ tag: tx['offer.tag'] || '', btn: tx['offer.btn'] || '', phones: tx['offer.phones'] || '' }); } }, [raw]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!raw || !f) return <Spinner />;
  const texts = raw.texts || {};
  const own = raw.images || {};
  const isOn = texts['offer.show'] !== 'no';
  const poster = site.img('offer.poster', '/img/offers/christmas-offer.jpg');
  const saveTexts = (patch, msg) => { const next = { ...texts }; Object.entries(patch).forEach(([k, v]) => { if (v) next[k] = v; else delete next[k]; }); return save('texts', next, msg); };

  const pick = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { notify('Please choose an image (JPG, PNG or WebP).', 'danger'); return; }
    if (file.size > 10 * 1024 * 1024) { notify('The poster is larger than 10 MB.', 'danger'); return; }
    setBusy('up');
    const u = await upload(file, 'Offer poster');
    if (u && await save('images', { ...own, 'offer.poster': u }, 'New offer poster uploaded')) await saveTexts({ 'offer.show': '' }, 'New offer poster is live on the home page');
    setBusy('');
  };
  const toggle = async () => { setBusy('on'); await saveTexts({ 'offer.show': isOn ? 'no' : '' }, isOn ? 'Offer popup switched off' : 'Offer popup switched on'); setBusy(''); };
  const remove = async () => {
    const ok = await confirm({ title: 'Delete this offer poster?', body: 'The popup stops showing on the home page. Upload a new poster any time for the next festival.', ok: 'Delete poster', danger: true });
    if (!ok) return;
    setBusy('del');
    const n = { ...own }; delete n['offer.poster'];
    if (await save('images', n, 'Offer poster deleted')) await saveTexts({ 'offer.show': 'no' }, 'Offer poster deleted – the popup is off');
    setBusy('');
  };
  const saveDetails = async () => { setBusy('txt'); await saveTexts({ 'offer.tag': f.tag.trim(), 'offer.btn': f.btn.trim(), 'offer.phones': f.phones.trim() }, 'Offer details saved'); setBusy(''); };

  return (
    <>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
        <div>
          <h1 className="h3 mb-1">Festival offer</h1>
          <p className="small text-secondary mb-0">Your offer poster pops up when someone opens the home page (once per visit).</p>
        </div>
        <a className="btn btn-outline-primary" href="/?offer=popup" target="_blank" rel="noopener noreferrer">Preview on the website</a>
      </div>
      <Note />
      {confirmEl}
      <div className="row g-4">
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <b>Current poster</b>
                {isOn ? <span className="badge text-bg-success">Showing on the website</span> : <span className="badge text-bg-secondary">Off – not showing</span>}
              </div>
              {isOn || own['offer.poster']
                ? <img src={poster} alt="Current festival offer poster" className="w-100 rounded border" style={{ maxHeight: 520, objectFit: 'contain', background: '#f3f5f8', opacity: isOn ? 1 : 0.45 }} />
                : <div className="rounded border d-grid text-center text-secondary" style={{ minHeight: 260, placeItems: 'center', background: '#f3f5f8' }}><span>No poster.<br />Upload one for the next festival.</span></div>}
              <div className="d-flex flex-wrap gap-2 mt-3">
                <label className={'btn btn-primary mb-0 flex-grow-1' + (busy ? ' disabled' : '')}>
                  {busy === 'up' ? 'Uploading…' : 'Upload new poster'}
                  <input type="file" accept="image/*" hidden disabled={!!busy} onChange={(e) => { pick(e.target.files[0]); e.target.value = ''; }} />
                </label>
                {(isOn || own['offer.poster']) && <button type="button" className="btn btn-outline-secondary" disabled={!!busy} onClick={toggle}>{isOn ? 'Switch off' : 'Switch on'}</button>}
                {(isOn || own['offer.poster']) && <button type="button" className="btn btn-outline-danger" disabled={!!busy} onClick={remove}>Delete poster</button>}
              </div>
              <small className="text-secondary d-block mt-2">Upright poster works best (for example 1080 × 1350 px), JPG or PNG, up to 10 MB. Uploading a new poster switches the popup on.</small>
            </div>
          </div>
        </div>
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <b className="d-block mb-3">Offer details</b>
              <label className="form-label small mb-1" htmlFor="fo-tag">Offer name</label>
              <input id="fo-tag" className="form-control mb-3" maxLength={60} placeholder="Christmas offer" value={f.tag} onChange={(e) => setF((x) => ({ ...x, tag: e.target.value }))} />
              <label className="form-label small mb-1" htmlFor="fo-btn">Button text (opens the free consultation form)</label>
              <input id="fo-btn" className="form-control mb-3" maxLength={40} placeholder="Claim the offer" value={f.btn} onChange={(e) => setF((x) => ({ ...x, btn: e.target.value }))} />
              <label className="form-label small mb-1" htmlFor="fo-ph">Phone number for "Call now" (more than one: separate with commas)</label>
              <input id="fo-ph" className="form-control mb-3" maxLength={80} placeholder="9014300930, 9000700930" value={f.phones} onChange={(e) => setF((x) => ({ ...x, phones: e.target.value }))} />
              <button type="button" className="btn btn-primary" disabled={!!busy} onClick={saveDetails}>{busy === 'txt' ? 'Saving…' : 'Save details'}</button>
              <hr className="my-4" />
              <p className="small text-secondary mb-1"><b>Each festival:</b> upload the new poster → change the offer name → Save.</p>
              <p className="small text-secondary mb-0"><b>After the festival:</b> press <b>Delete poster</b> (or Switch off to keep it for next year).</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
