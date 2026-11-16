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
