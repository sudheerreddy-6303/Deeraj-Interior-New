// Small fetch wrapper for the Express API. Throws Error(message) with a readable message.
const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const TOKEN_KEY = 'di-admin-token';
const API_HINT = BASE
  ? `VITE_API_URL is ${BASE}; check that address is the Express server`
  : 'start it with npm run dev:server, or set VITE_API_URL in client/.env when the API is on another domain, then rebuild';
/** Where this website sends API requests (shown on the admin login page). */
export const API_BASE = BASE || '(same site) /api';

export const getToken = () => { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } };
export const setToken = (t) => { try { if (t) localStorage.setItem(TOKEN_KEY, t); else localStorage.removeItem(TOKEN_KEY); } catch (e) { /* storage blocked */ } };

/** Turns a stored path like /uploads/x.jpg into a full URL when the API lives on another domain. */
export const fileUrl = (u) => (!u ? '' : /^https?:\/\//.test(u) ? u : BASE + u);

export async function api(path, { method = 'GET', body, auth = false, form } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth) headers.Authorization = 'Bearer ' + getToken();
  let res;
  try {
    res = await fetch(BASE + '/api' + path, { method, headers, body: form || (body !== undefined ? JSON.stringify(body) : undefined) });
  } catch (e) {
    throw Object.assign(new Error(`Cannot reach the server${BASE ? ' at ' + BASE : ''}. Make sure the API (npm run dev:server) is running, and that CLIENT_URL in server/.env includes this website's address.`), { code: 'NETWORK' });
  }
  let data = null;
  const isJson = (res.headers.get('content-type') || '').includes('application/json');
  try { data = isJson ? await res.json() : null; } catch (e) { data = null; }
  // A web page came back instead of API data: the frontend is not connected to the API
  if (!isJson && res.status !== 204) {
    throw Object.assign(new Error(`The website is not connected to the API (${API_HINT}).`), { code: 'NO_API', status: res.status });
  }
  if (!res.ok) {
    const err = new Error((data && data.error) || `Request failed (${res.status}).`);
    err.status = res.status;
    if (res.status === 401 && auth) setToken('');
    throw err;
  }
  return data;
}

/** Upload one photo or video (admin). Returns { url, type }. */
export async function uploadFile(file) {
  file = await shrinkPhoto(file); // speed (Dec 2026): large photos are resized before upload; previous: sent as-is
  const form = new FormData();
  form.append('file', file);
  return api('/admin/upload', { method: 'POST', form, auth: true });
}

/* Speed (Dec 2026): a phone/camera photo is often 4–10 MB. Website visitors never need more than
   2400 px, so JPG/WebP photos over 700 KB (or PNGs over 1.5 MB) are resized to at most 2400 px and saved
   at high quality — usually 300–700 KB, with no visible difference. GIFs, videos and small files are unchanged. */
const PHOTO_MAX = 2400;
async function shrinkPhoto(file) {
  try {
    const type = (file && file.type) || '';
    const big = (/^image\/(jpeg|webp)$/.test(type) && file.size > 700 * 1024) || (type === 'image/png' && file.size > 1.5 * 1024 * 1024);
    if (!big || typeof createImageBitmap !== 'function') return file;
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, PHOTO_MAX / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * k); const h = Math.round(bmp.height * k);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d').drawImage(bmp, 0, 0, w, h);
    if (bmp.close) bmp.close();
    const out = type === 'image/png' ? 'image/webp' : type; // PNG → WebP keeps transparency
    const blob = await new Promise((ok) => c.toBlob(ok, out, 0.86));
    if (!blob || blob.size >= file.size) return file;
    const name = file.name.replace(/\.[^.]+$/, '') + (out === 'image/webp' ? '.webp' : '.jpg');
    return new File([blob], name, { type: out });
  } catch (e) { return file; }
}
