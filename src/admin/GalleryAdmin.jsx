import { useEffect, useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { api, uploadFile } from '../lib/api.js';
import { media } from '../lib/site.jsx';
import { videoEmbed } from '../lib/video.js';
import { useToast } from '../components/Toasts.jsx';
import { ROOM_TYPES, typeLabel } from '../lib/galleryTypes.js';
import useConfirm from '../components/Confirm.jsx';

// Admin → Gallery: photos and videos shown on the website's Gallery page.
// Add many photos at once, add videos (upload an MP4 or paste a YouTube / Google Drive link),
// change the title and room type, show or hide, change the order and delete.

export const CATEGORIES = [['bedroom', 'Bedroom'], ['living', 'Living room'], ['kitchen', 'Kitchen'], ['wardrobe', 'Wardrobe'], ['commercial', 'Commercial'], ['factory', 'Factory'], ['other', 'Other']];
const catLabel = (k) => (CATEGORIES.find((c) => c[0] === k) || [, 'Other'])[1];
const MAX_PHOTO = 10 * 1024 * 1024; // previous: 5 MB
const MAX_VIDEO = 60 * 1024 * 1024;

function Thumb({ x }) {
  if (x.kind === 'photo') return <img src={media(x.src)} alt="" />;
  const v = videoEmbed(x.link);
  const poster = media(x.poster) || (v && v.thumb);
  return (
    <>
      <span className="ga-nop" aria-hidden="true" />{poster ? <img src={poster} alt="" style={{ position: 'relative' }} onError={(e) => { e.currentTarget.style.display = 'none'; }} /> : x.src ? <video src={`${media(x.src)}#t=0.5`} muted preload="metadata" /> : null}
      <span className="ga-play" aria-hidden="true">▶</span>
    </>
  );
}

/** Add / edit one item (photo or video). */
function ItemForm({ show, item, kind, onHide, onSaved, fail }) {
  const notify = useToast();
  const blank = { kind, title: '', category: 'other', subtype: '', src: '', link: '', poster: '', active: true };
  const [f, setF] = useState(blank);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState('');
  const [err, setErr] = useState('');
  useEffect(() => { if (show) { setF(item ? { ...blank, ...item } : blank); setErr(''); } }, [show, item, kind]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const upload = async (file, label, k, isVideo) => {
    if (!file) return;
    if (isVideo ? !/^video\/(mp4|webm)$/.test(file.type) : !file.type.startsWith('image/')) { notify(isVideo ? 'Please choose an MP4 or WebM video.' : 'Please choose a photo (JPG, PNG or WebP).', 'danger'); return; }
    if (file.size > (isVideo ? MAX_VIDEO : MAX_PHOTO)) { notify(isVideo ? 'The video is larger than 60 MB. Compress it, or upload it to YouTube and paste the link.' : 'The photo is larger than 10 MB.', 'danger'); return; }
    setUploading(label);
    try { const r = await uploadFile(file); setF((x) => ({ ...x, [k]: r.url })); notify(`${label} uploaded`); }
    catch (e) { fail(e); } finally { setUploading(''); }
  };

  const save = async (e) => {
    e.preventDefault();
    if (f.kind === 'photo' && !f.src) { setErr('Upload a photo.'); return; }
    if (f.kind === 'video' && !f.src && !f.link.trim()) { setErr('Upload a video file or paste a YouTube / Google Drive link.'); return; }
    if (f.kind === 'video' && f.link.trim() && !videoEmbed(f.link)) { setErr('This is not a video link. Use a YouTube link, or a Google Drive file link (Share → Copy link).'); return; }
    setBusy(true); setErr('');
    try {
      const body = { kind: f.kind, title: f.title, category: f.category, subtype: ROOM_TYPES[f.category] ? f.subtype : '', src: f.src, link: f.link.trim(), poster: f.poster, active: f.active };
      const r = item ? await api(`/admin/gallery/${item.id}`, { method: 'PUT', auth: true, body }) : await api('/admin/gallery', { method: 'POST', auth: true, body });
      notify(item ? 'Saved' : f.kind === 'video' ? 'Video added to the gallery' : 'Photo added to the gallery');
      onSaved(r);
    } catch (e2) { setErr(e2.message); fail(e2, true); } finally { setBusy(false); }
  };

  const v = f.kind === 'video' ? videoEmbed(f.link) : null;
  return (
    <Modal show={show} onHide={onHide} centered scrollable className="di-modal" aria-labelledby="ga-title">
      <Modal.Header closeButton className="border-0 pb-0"><Modal.Title as="h2" id="ga-title" className="h4">{item ? (f.kind === 'video' ? 'Edit video' : 'Edit photo') : 'Add video'}</Modal.Title></Modal.Header>
      <form onSubmit={save} noValidate className="d-contents">
        <Modal.Body>
          {f.kind === 'photo' ? (
            <div className="mb-3">
              <div className="ga-preview">{f.src ? <img src={media(f.src)} alt="" /> : <span className="text-secondary small">No photo</span>}</div>
              <label className={'btn btn-sm btn-outline-secondary mt-2 mb-0' + (uploading ? ' disabled' : '')}>Change photo
                <input type="file" accept="image/*" hidden onChange={(e) => { upload(e.target.files[0], 'Photo', 'src'); e.target.value = ''; }} />
              </label>
            </div>
          ) : (
            <>
              <label className="form-label" htmlFor="ga-link">YouTube or Google Drive link</label>
              <input id="ga-link" className="form-control" value={f.link} onChange={set('link')} placeholder="https://www.youtube.com/watch?v=…  or  https://drive.google.com/file/d/…/view" />
              <small className="text-secondary d-block mb-1">{v ? `✓ ${v.host === 'youtube' ? 'YouTube' : 'Google Drive'} video found` : 'Google Drive: set sharing to "Anyone with the link", then Share → Copy link.'}</small>
              <div className="ga-or"><span>or upload the video file</span></div>
              <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                <label className={'btn btn-sm btn-outline-secondary mb-0' + (uploading ? ' disabled' : '')}>{f.src ? 'Change video file' : 'Upload MP4 (up to 60 MB)'}
                  <input type="file" accept="video/mp4,video/webm" hidden onChange={(e) => { upload(e.target.files[0], 'Video', 'src', true); e.target.value = ''; }} />
                </label>
                {f.src && <><span className="small text-success">✓ Video file uploaded</span><button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setF((x) => ({ ...x, src: '' }))}>Remove file</button></>}
              </div>
              <label className="form-label">Cover photo <span className="text-secondary">(optional{v && v.host === 'youtube' ? ' – YouTube cover is used if empty' : ''})</span></label>
              <div className="d-flex align-items-center gap-2 mb-3">
                <div className="ga-cover">{f.poster ? <img src={media(f.poster)} alt="" /> : v && v.thumb ? <img src={v.thumb} alt="" /> : <span className="small text-secondary">None</span>}</div>
                <label className={'btn btn-sm btn-outline-secondary mb-0' + (uploading ? ' disabled' : '')}>{f.poster ? 'Change' : 'Upload'}
                  <input type="file" accept="image/*" hidden onChange={(e) => { upload(e.target.files[0], 'Cover photo', 'poster'); e.target.value = ''; }} />
                </label>
                {f.poster && <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setF((x) => ({ ...x, poster: '' }))}>Remove</button>}
              </div>
            </>
          )}
          {uploading && <p className="small text-primary" role="status"><span className="spinner-border spinner-border-sm me-1" aria-hidden="true" />Uploading {uploading}… please keep this window open.</p>}
          <div className="row g-3">
            <div className="col-sm-7"><label className="form-label" htmlFor="ga-t">Title <span className="text-secondary">(optional)</span></label><input id="ga-t" className="form-control" maxLength={160} value={f.title} onChange={set('title')} placeholder={f.kind === 'video' ? 'Villa walkthrough, Kompally' : 'Master bedroom, Kokapet'} /></div>
            <div className="col-sm-5"><label className="form-label" htmlFor="ga-c">Room</label>
              <select id="ga-c" className="form-select" value={f.category} onChange={(e) => setF((x) => ({ ...x, category: e.target.value, subtype: '' }))}>{CATEGORIES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
            {ROOM_TYPES[f.category] && (
              <div className="col-12"><label className="form-label" htmlFor="ga-s">Type</label>
                <select id="ga-s" className="form-select" value={f.subtype} onChange={set('subtype')}>
                  <option value="">Not set</option>
                  {ROOM_TYPES[f.category].map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select></div>
            )}
            <div className="col-12"><div className="form-check form-switch"><input id="ga-on" className="form-check-input" type="checkbox" role="switch" checked={f.active} onChange={set('active')} /><label className="form-check-label" htmlFor="ga-on">Show on the website</label></div></div>
          </div>
          {err && <div className="alert alert-danger mt-3 mb-0" role="alert">{err}</div>}
        </Modal.Body>
        <Modal.Footer className="border-0">
          <button type="button" className="btn btn-outline" onClick={onHide}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={busy || !!uploading}>{busy ? 'Saving…' : item ? 'Save' : 'Add video'}</button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}

export default function GalleryAdmin({ onAuthError }) {
  const notify = useToast();
  const [confirm, confirmEl] = useConfirm();
  const [list, setList] = useState(null);
  const [edit, setEdit] = useState(null); // null | 'video' | item
  const [cat, setCat] = useState('other');
  const [subtype, setSubtype] = useState('');
  const [progress, setProgress] = useState(null); // { done, total }
  const [texts, setTexts] = useState(null);
  const pick = useRef(null);
  const fail = (e, quiet) => { if (!onAuthError(e) && !quiet) notify(e.message, 'danger'); };
  const load = () => api('/admin/gallery', { auth: true }).then(setList).catch((e) => { setList([]); fail(e); });
  useEffect(() => {
    load();
    api('/admin/site', { auth: true }).then((d) => setTexts(d.texts || {})).catch(() => setTexts({}));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // add many photos at once: each is uploaded, then added with the chosen room type
  const addPhotos = async (files) => {
    const ok = [...files].filter((f) => f.type.startsWith('image/'));
    const big = ok.filter((f) => f.size > MAX_PHOTO);
    const go = ok.filter((f) => f.size <= MAX_PHOTO);
    if (big.length) notify(`${big.length} photo${big.length > 1 ? 's are' : ' is'} larger than 10 MB and ${big.length > 1 ? 'were' : 'was'} skipped.`, 'danger');
    if (!go.length) return;
    setProgress({ done: 0, total: go.length });
    let added = 0;
    for (const file of go) {
      try {
        const r = await uploadFile(file);
        const item = await api('/admin/gallery', { method: 'POST', auth: true, body: { kind: 'photo', src: r.url, category: cat, subtype: ROOM_TYPES[cat] ? subtype : '', title: '' } });
        setList((l) => [item, ...(l || [])]);
        added++;
      } catch (e) { fail(e); if (e.status === 401) break; }
      setProgress((p) => ({ ...p, done: p.done + 1 }));
    }
    setProgress(null);
    if (added) notify(`${added} photo${added > 1 ? 's' : ''} added to the gallery`);
  };

  const toggle = async (x) => {
    try { const u = await api(`/admin/gallery/${x.id}`, { method: 'PUT', auth: true, body: { active: !x.active } }); setList((l) => l.map((y) => (y.id === x.id ? u : y))); notify(u.active ? 'Shown on the website' : 'Hidden from the website', 'info'); }
    catch (e) { fail(e); }
  };
  const move = async (i, d) => {
    const j = i + d; if (j < 0 || j >= list.length) return;
    const next = [...list]; [next[i], next[j]] = [next[j], next[i]];
    setList(next);
    try { await api('/admin/gallery/reorder', { method: 'POST', auth: true, body: { ids: next.map((x) => x.id) } }); notify('Order saved'); }
    catch (e) { fail(e); load(); }
  };
  const remove = async (x) => {
    if (!(await confirm({ title: `Delete this ${x.kind}?`, body: 'It will be removed from the Gallery page. This cannot be undone. To keep it but not show it, switch "Shown" off instead.', ok: 'Delete', danger: true }))) return;
    try { await api(`/admin/gallery/${x.id}`, { method: 'DELETE', auth: true }); setList((l) => l.filter((y) => y.id !== x.id)); notify('Deleted'); }
    catch (e) { fail(e); }
  };
  const builtInOn = !texts || texts['gallery.showBuiltIn'] !== 'no';
  const setBuiltIn = async (on) => {
    const next = { ...(texts || {}), 'gallery.showBuiltIn': on ? 'yes' : 'no' };
    try { const d = await api('/admin/site/texts', { method: 'PUT', auth: true, body: { value: next } }); setTexts(d.texts || next); notify(on ? 'The 8 original photos are shown' : 'The 8 original photos are hidden', 'info'); }
    catch (e) { fail(e); }
  };

  const shown = list ? list.filter((x) => x.active).length : 0;
  const busy = !!progress;
  return (
    <>
      {confirmEl}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div>
          <h1 className="h3 mb-1">Gallery</h1>
          <p className="text-secondary small mb-0">Photos and videos on the website's Gallery page{list ? ` · ${list.length} added · ${shown} shown` : ''}</p>
        </div>
        <a className="btn btn-outline btn-sm" href="/gallery" target="_blank" rel="noopener noreferrer">View Gallery page</a>
      </div>

      <div className="card border-0 shadow-sm mb-4"><div className="card-body">
        <div className="ga-add">
          <div>
            <label className="form-label small mb-1" htmlFor="ga-cat">Room for new photos</label>
            <select id="ga-cat" className="form-select" value={cat} onChange={(e) => { setCat(e.target.value); setSubtype(''); }} disabled={busy}>{CATEGORIES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
          </div>
          {ROOM_TYPES[cat] && (
            <div>
              <label className="form-label small mb-1" htmlFor="ga-sub">Type</label>
              <select id="ga-sub" className="form-select" value={subtype} onChange={(e) => setSubtype(e.target.value)} disabled={busy}>
                <option value="">Not set</option>
                {ROOM_TYPES[cat].map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            </div>
          )}
          <button type="button" className="btn btn-primary" onClick={() => pick.current && pick.current.click()} disabled={busy}>+ Add photos</button>
          <input ref={pick} type="file" accept="image/*" multiple hidden onChange={(e) => { addPhotos(e.target.files); e.target.value = ''; }} />
          <button type="button" className="btn btn-outline-primary" onClick={() => setEdit('video')} disabled={busy}>+ Add video</button>
        </div>
        <p className="small text-secondary mb-0 mt-2">You can select many photos at once (up to 10 MB each). Videos: paste a YouTube or Google Drive link, or upload an MP4 up to 60 MB. New items appear first on the Gallery page.</p>
        {progress && <div className="mt-3" role="status"><div className="small mb-1">Uploading {progress.done + 1 > progress.total ? progress.total : progress.done + 1} of {progress.total}… please keep this page open.</div><div className="progress" style={{ height: 6 }}><div className="progress-bar" style={{ width: `${(progress.done / progress.total) * 100}%` }} /></div></div>}
        <div className="form-check form-switch mt-3 mb-0">
          <input id="ga-builtin" className="form-check-input" type="checkbox" role="switch" checked={builtInOn} disabled={!texts} onChange={(e) => setBuiltIn(e.target.checked)} />
          <label className="form-check-label small" htmlFor="ga-builtin">Also show the 8 original website photos after your photos (change those in Page images → Gallery page)</label>
        </div>
      </div></div>

      {!list ? <div className="text-center py-5"><span className="spinner-border text-primary" role="status" /></div>
        : !list.length ? (
          <div className="card border-0 shadow-sm"><div className="card-body text-center py-5">
            <p className="mb-3">No photos or videos added yet. Choose a room type and add your first photos.</p>
            <button type="button" className="btn btn-primary" onClick={() => pick.current && pick.current.click()}>Add photos</button>
          </div></div>
        ) : (
          <div className="ga-grid">
            {list.map((x, i) => (
              <div className={'card border-0 shadow-sm ga-item' + (x.active ? '' : ' is-off')} key={x.id}>
                <button type="button" className="ga-thumb" onClick={() => setEdit(x)} aria-label="Edit"><Thumb x={x} /></button>
                <div className="card-body p-2">
                  <div className="d-flex align-items-center gap-1 flex-wrap">
                    <span className="badge text-bg-light">{x.kind === 'video' ? 'Video' : 'Photo'}</span>
                    <span className="badge text-bg-light">{catLabel(x.category)}{x.subtype && typeLabel(x.category, x.subtype) ? ` · ${typeLabel(x.category, x.subtype)}` : ''}</span>
                    {!x.active && <span className="badge text-bg-secondary">Hidden</span>}
                  </div>
                  <div className="small text-truncate mt-1" title={x.title}>{x.title || <span className="text-secondary">No title</span>}</div>
                  <div className="d-flex align-items-center justify-content-between gap-1 mt-2">
                    <div className="form-check form-switch m-0" title="Show on the website">
                      <input id={`ga-on-${x.id}`} className="form-check-input" type="checkbox" role="switch" checked={x.active} onChange={() => toggle(x)} />
                      <label className="form-check-label small" htmlFor={`ga-on-${x.id}`}>Shown</label>
                    </div>
                    <div className="btn-group btn-group-sm" role="group" aria-label="Change order">
                      <button type="button" className="btn btn-outline-secondary" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move earlier">←</button>
                      <button type="button" className="btn btn-outline-secondary" onClick={() => move(i, 1)} disabled={i === list.length - 1} aria-label="Move later">→</button>
                    </div>
                  </div>
                  <div className="d-flex gap-1 mt-2">
                    <button type="button" className="btn btn-sm btn-outline-primary flex-fill" onClick={() => setEdit(x)}>Edit</button>
                    <button type="button" className="btn btn-sm btn-outline-danger flex-fill" onClick={() => remove(x)}>Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      <ItemForm show={!!edit} kind={edit === 'video' ? 'video' : (edit && edit.kind) || 'photo'} item={edit && edit !== 'video' ? edit : null} onHide={() => setEdit(null)} fail={fail}
        onSaved={(r) => { setList((l) => (l.some((x) => x.id === r.id) ? l.map((x) => (x.id === r.id ? r : x)) : [r, ...l])); setEdit(null); }} />
    </>
  );
}
