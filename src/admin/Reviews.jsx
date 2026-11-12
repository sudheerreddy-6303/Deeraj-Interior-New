import { useEffect, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { api, uploadFile, fileUrl } from '../lib/api.js';
import { useToast } from '../components/Toasts.jsx';
import useConfirm from '../components/Confirm.jsx';

// Admin → Client reviews: the reviews shown on the home page.
// Add / edit / delete, show or hide, and change the order. Photos are uploaded here.

// uploaded files live on the API (/uploads/…); the website's own photos (/img/…) on the frontend
export const media = (u) => (!u ? '' : /^\/uploads\//.test(u) ? fileUrl(u) : u);

const EMPTY = { name: '', place: '', project: '', text: '', rating: 5, photo: '', home: '', gallery: [], active: true };
const Star = ({ on }) => <span style={{ color: on ? '#f2b01e' : '#d9cfc4' }}>★</span>;

function PhotoBox({ label, value, onPick, onClear, busy, round }) {
  return (
    <div className="rvw-box">
      <div className={'rvw-ph' + (round ? ' is-round' : '')}>
        {value ? <img src={media(value)} alt={label} /> : <span className="text-secondary small">No photo</span>}
      </div>
      <div className="d-flex gap-1 flex-wrap justify-content-center">
        <label className={'btn btn-sm btn-outline-secondary mb-0' + (busy ? ' disabled' : '')}>
          {value ? 'Change' : 'Upload'}
          <input type="file" accept="image/*" hidden disabled={busy} onChange={(e) => { onPick(e.target.files[0]); e.target.value = ''; }} />
        </label>
        {value && <button type="button" className="btn btn-sm btn-outline-danger" onClick={onClear} disabled={busy}>Remove</button>}
      </div>
      <small className="text-secondary text-center d-block mt-1">{label}</small>
    </div>
  );
}

function ReviewForm({ show, item, onHide, onSaved, fail }) {
  const notify = useToast();
  const [f, setF] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState('');
  const [err, setErr] = useState('');
  useEffect(() => { if (show) { setF(item ? { ...EMPTY, ...item } : EMPTY); setErr(''); } }, [show, item]);

  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const upload = async (file, label, apply) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { notify('Please choose a photo (JPG, PNG or WebP).', 'danger'); return; }
    setUploading(label);
    try { const r = await uploadFile(file); apply(r.url); notify(`${label} uploaded`); }
    catch (e) { fail(e); } finally { setUploading(''); }
  };
  const setGal = (i, url) => setF((x) => { const g = [...x.gallery]; if (url) g[i] = url; else g.splice(i, 1); return { ...x, gallery: g.filter(Boolean).slice(0, 3) }; });

  const save = async (e) => {
    e.preventDefault();
    if (!f.name.trim()) { setErr('Enter the client name.'); return; }
    if (!f.text.trim()) { setErr('Enter the review text.'); return; }
    setBusy(true); setErr('');
    try {
      const body = { name: f.name, place: f.place, project: f.project, text: f.text, rating: Number(f.rating), photo: f.photo, home: f.home, gallery: f.gallery, active: f.active };
      const r = item ? await api(`/admin/testimonials/${item.id}`, { method: 'PUT', auth: true, body }) : await api('/admin/testimonials', { method: 'POST', auth: true, body });
      notify(item ? 'Review updated' : 'Review added');
      onSaved(r);
    } catch (e2) { setErr(e2.message); fail(e2, true); } finally { setBusy(false); }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered scrollable className="di-modal" aria-labelledby="rvw-title">
      <Modal.Header closeButton className="border-0 pb-0"><Modal.Title as="h2" id="rvw-title" className="h4">{item ? 'Edit review' : 'Add review'}</Modal.Title></Modal.Header>
      <form onSubmit={save} noValidate className="d-contents">
        <Modal.Body>
          <h3 className="h6 mb-2">Photos</h3>
          <div className="rvw-photos mb-1">
            <PhotoBox label="Client photo" round value={f.photo} busy={!!uploading} onPick={(file) => upload(file, 'Client photo', (u) => setF((x) => ({ ...x, photo: u })))} onClear={() => setF((x) => ({ ...x, photo: '' }))} />
            <PhotoBox label="Main home photo" value={f.home} busy={!!uploading} onPick={(file) => upload(file, 'Main home photo', (u) => setF((x) => ({ ...x, home: u })))} onClear={() => setF((x) => ({ ...x, home: '' }))} />
            {[0, 1, 2].map((i) => (
              <PhotoBox key={i} label={`Home photo ${i + 1}`} value={f.gallery[i] || ''} busy={!!uploading || (!f.gallery[i] && i > f.gallery.length)}
                onPick={(file) => upload(file, `Home photo ${i + 1}`, (u) => setGal(f.gallery[i] ? i : f.gallery.length, u))} onClear={() => setGal(i, '')} />
            ))}
          </div>
          <p className="small text-secondary mb-3">The client photo fills the left side of the card (if empty, the main home photo is shown with the client's initials). The 3 home photos appear under the review. Square or 4:3 photos look best.</p>
          {uploading && <p className="small text-primary" role="status"><span className="spinner-border spinner-border-sm me-1" aria-hidden="true" />Uploading {uploading}…</p>}

          <div className="row g-3">
            <div className="col-md-6"><label className="form-label" htmlFor="rv-name">Client name *</label><input id="rv-name" className="form-control" maxLength={120} value={f.name} onChange={set('name')} placeholder="Mr. Rajesh Kumar & Mrs. Priya Kumar" /></div>
            <div className="col-md-6"><label className="form-label" htmlFor="rv-place">Location</label><input id="rv-place" className="form-control" maxLength={160} value={f.place} onChange={set('place')} placeholder="Kompally, Hyderabad" /></div>
            <div className="col-md-8"><label className="form-label" htmlFor="rv-project">Project</label><input id="rv-project" className="form-control" maxLength={160} value={f.project} onChange={set('project')} placeholder="2 BHK Apartment" /></div>
            <div className="col-md-4"><label className="form-label" htmlFor="rv-rating">Rating</label>
              <select id="rv-rating" className="form-select" value={f.rating} onChange={set('rating')}>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'★'.repeat(n)} {n}.0</option>)}
              </select></div>
            <div className="col-12"><label className="form-label" htmlFor="rv-text">Review *</label>
              <textarea id="rv-text" className="form-control" rows={4} maxLength={1000} value={f.text} onChange={set('text')} placeholder="What the client said about the work" />
              <small className="text-secondary">{f.text.length}/1000</small></div>
            <div className="col-12"><div className="form-check form-switch"><input id="rv-active" className="form-check-input" type="checkbox" role="switch" checked={f.active} onChange={set('active')} /><label className="form-check-label" htmlFor="rv-active">Show on the website</label></div></div>
          </div>
          {err && <div className="alert alert-danger mt-3 mb-0" role="alert">{err}</div>}
        </Modal.Body>
        <Modal.Footer className="border-0">
          <button type="button" className="btn btn-outline" onClick={onHide}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={busy || !!uploading}>{busy ? 'Saving…' : 'Save review'}</button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}

export default function Reviews({ onAuthError }) {
  const notify = useToast();
  const [confirm, confirmEl] = useConfirm();
  const [list, setList] = useState(null);
  const [edit, setEdit] = useState(null); // null | 'new' | review
  const fail = (e, quiet) => { if (!onAuthError(e) && !quiet) notify(e.message, 'danger'); };
  const load = () => api('/admin/testimonials', { auth: true }).then(setList).catch((e) => { setList([]); fail(e); });
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = async (r) => {
    try { const u = await api(`/admin/testimonials/${r.id}`, { method: 'PUT', auth: true, body: { active: !r.active } }); setList((l) => l.map((x) => (x.id === r.id ? u : x))); notify(u.active ? 'Review is now shown on the website' : 'Review hidden from the website', 'info'); }
    catch (e) { fail(e); }
  };
  const move = async (i, d) => {
    const j = i + d; if (j < 0 || j >= list.length) return;
    const next = [...list]; [next[i], next[j]] = [next[j], next[i]];
    setList(next);
    try { await api('/admin/testimonials/reorder', { method: 'POST', auth: true, body: { ids: next.map((x) => x.id) } }); notify('Order saved'); }
    catch (e) { fail(e); load(); }
  };
  const remove = async (r) => {
    if (!(await confirm({ title: 'Delete this review?', body: `${r.name}'s review will be removed from the website. This cannot be undone. To keep it but not show it, switch "Shown" off instead.`, ok: 'Delete', danger: true }))) return;
    try { await api(`/admin/testimonials/${r.id}`, { method: 'DELETE', auth: true }); setList((l) => l.filter((x) => x.id !== r.id)); notify('Review deleted'); }
    catch (e) { fail(e); }
  };

  const shown = list ? list.filter((r) => r.active).length : 0;
  return (
    <>
      {confirmEl}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
        <div>
          <h1 className="h3 mb-1">Client reviews</h1>
          {list && <p className="text-secondary small mb-0">{list.length} review{list.length === 1 ? '' : 's'} · {shown} shown on the home page</p>}
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setEdit('new')}>+ Add review</button>
      </div>

      {!list ? <div className="text-center py-5"><span className="spinner-border text-primary" role="status" /></div>
        : !list.length ? (
          <div className="card border-0 shadow-sm"><div className="card-body text-center py-5">
            <p className="mb-3">No reviews yet. The home page review section stays empty until you add one.</p>
            <button type="button" className="btn btn-primary" onClick={() => setEdit('new')}>Add the first review</button>
          </div></div>
        ) : (
          <div className="rvw-list">
            {list.map((r, i) => (
              <div className={'card border-0 shadow-sm rvw-item' + (r.active ? '' : ' is-off')} key={r.id}>
                <div className="card-body">
                  <div className="rvw-thumb">
                    {r.photo || r.home ? <img src={media(r.photo || r.home)} alt="" /> : <span>{r.name.charAt(0)}</span>}
                  </div>
                  <div className="rvw-main">
                    <div className="d-flex flex-wrap align-items-center gap-2">
                      <b>{r.name}</b>
                      {!r.active && <span className="badge text-bg-secondary">Hidden</span>}
                      <span className="small">{[1, 2, 3, 4, 5].map((n) => <Star key={n} on={n <= r.rating} />)}</span>
                    </div>
                    <div className="small text-secondary">{[r.place, r.project && `Project: ${r.project}`].filter(Boolean).join(' · ') || '—'}</div>
                    <p className="small mb-0 mt-1 rvw-text">“{r.text}”</p>
                    {r.gallery.length > 0 && <div className="rvw-gal">{r.gallery.map((g, k) => <img key={k} src={media(g)} alt="" />)}</div>}
                  </div>
                  <div className="rvw-acts">
                    <div className="form-check form-switch m-0" title="Show on the website">
                      <input id={`rv-on-${r.id}`} className="form-check-input" type="checkbox" role="switch" checked={r.active} onChange={() => toggle(r)} />
                      <label className="form-check-label small" htmlFor={`rv-on-${r.id}`}>Shown</label>
                    </div>
                    <div className="btn-group btn-group-sm" role="group" aria-label="Change order">
                      <button type="button" className="btn btn-outline-secondary" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">↑</button>
                      <button type="button" className="btn btn-outline-secondary" onClick={() => move(i, 1)} disabled={i === list.length - 1} aria-label="Move down">↓</button>
                    </div>
                    <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setEdit(r)}>Edit</button>
                    <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => remove(r)}>Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      <ReviewForm show={!!edit} item={edit && edit !== 'new' ? edit : null} onHide={() => setEdit(null)} fail={fail}
        onSaved={(r) => { setList((l) => (l.some((x) => x.id === r.id) ? l.map((x) => (x.id === r.id ? r : x)) : [...l, r])); setEdit(null); }} />
    </>
  );
}
