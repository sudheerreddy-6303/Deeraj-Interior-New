import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api, fileUrl } from './api.js';

// Website content from the database (Admin → Website): photos, hero slides, text, contact details.
// Built-in values below are used until the database answers (and if it cannot be reached),
// so the website never shows empty spaces. The last answer is cached in this browser for a fast start.

export const TEXT_DEFAULTS = {
  'hero.title': 'Transform Your Space',
  'hero.with': 'With',
  'hero.highlight': 'Deeraj Interiors',
  'hero.services': 'Modular Kitchens\nWardrobes\nFull Home Interiors\nCommercial Interiors',
  'hero.tagline': 'Design. Manufacture. Execute.\nCreating beautiful spaces that inspire living.',
  'stat1.value': '15,000', 'stat1.label': 'sq.ft modular factory',
  'stat2.value': '250+', 'stat2.label': 'Projects executed',
  'stat3.value': 'SINCE 2021', 'stat3.label': 'Interior designers in Hyderabad',
  phone: '+91 90007 00930',
  email: 'deerajinteriors@gmail.com',
  whatsapp: '919000700930',
  'factory.videoUrl': 'https://www.youtube.com/watch?v=4a4sK6UAR-k', // previous (Drive): https://drive.google.com/file/d/1fu6oM3hG3xBrNQm43KPmWS31383b18Pl/view?usp=sharing
  // Google Drive / YouTube link for the factory video (Admin → Text & contact)
  'franchise.formUrl': 'https://docs.google.com/forms/d/e/1FAIpQLSc9jQ28-ZAS7tQ3IP--q29SUun36eZSyjpGVfomj0ifPjTN6g/viewform?usp=publish-editor',
  'social.linkedin': '', 'social.instagram': '', 'social.youtube': '', 'social.facebook': ''
};

export const LOCATION_DEFAULTS = [
  { name: 'Suchitra-Kompally Experience Center', address: 'Plot 119, Suchitra Circle, Pet Basheerabad, Hyderabad – 500067', phone: '+91 90007 00930', map: 'https://maps.google.com/?q=Suchitra+Circle+Hyderabad' },
  { name: 'Nanakramguda-Hitech City Experience Center', address: 'Pavani Encore, adj. to Nanakramguda Tollgate, Telangana – 500075', phone: '+91 90143 00930', map: 'https://maps.google.com/?q=Pavani+Encore+Nanakramguda' },
  { name: 'Medchal Modular Factory', address: 'Pudur, Medchal, 5 min from ORR Exit No. 06, Hyderabad – 500033', phone: '+91 90007 00910', map: 'https://maps.google.com/?q=Pudur+Medchal' }
];

// uploaded files live on the API (/uploads/…)
export const media = (u) => (!u ? '' : /^\/uploads\//.test(u) ? fileUrl(u) : u);

const CACHE = 'di-site';
const readCache = () => { try { return JSON.parse(localStorage.getItem(CACHE) || 'null'); } catch (e) { return null; } };
const EMPTY = { texts: {}, images: {}, slides: null, locations: null, library: {} };

const Ctx = createContext(null);

export function SiteProvider({ children }) {
  const [data, setData] = useState(() => readCache() || EMPTY);
  useEffect(() => {
    let alive = true;
    api('/site').then((d) => {
      if (!alive) return;
      setData(d);
      try { localStorage.setItem(CACHE, JSON.stringify(d)); } catch (e) { /* storage blocked */ }
    }).catch(() => { /* keep cached / built-in content */ });
    return () => { alive = false; };
  }, []);
  const value = useMemo(() => makeSite(data), [data]);
  useEffect(() => { window.__DI_WA = value.t('whatsapp') || TEXT_DEFAULTS.whatsapp; }, [value]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function makeSite(d) {
  const texts = { ...TEXT_DEFAULTS, ...Object.fromEntries(Object.entries(d.texts || {}).filter(([, v]) => v !== '' || true)) };
  const lib = d.library || {};
  const norm = (p) => (p || '').replace(/^(?!\/|https?:)/, '/'); // "img/x.jpg" → "/img/x.jpg"
  return {
    raw: d,
    /** text by key */
    t: (k) => (texts[k] != null ? texts[k] : ''),
    /** lines of a multi-line text */
    lines: (k) => String(texts[k] || '').split('\n').map((x) => x.trim()).filter(Boolean),
    /** photo for a slot: admin's photo → built-in photo from the database → built-in file */
    img: (slot, def) => {
      const own = d.images && d.images[slot];
      if (own) return media(own);
      const p = norm(def);
      return lib[p] ? media(lib[p]) : p;
    },
    /** a built-in file (logo, …) from the database when available */
    file: (p) => (lib[p] ? media(lib[p]) : p),
    slides: Array.isArray(d.slides) && d.slides.length ? d.slides.map((s) => ({ ...s, img: media(s.img), video: media(s.video) })) : null,
    locations: Array.isArray(d.locations) && d.locations.length ? d.locations : LOCATION_DEFAULTS,
    hasLocations: Array.isArray(d.locations) && d.locations.length > 0,
    wa: (msg) => `https://wa.me/${texts.whatsapp || TEXT_DEFAULTS.whatsapp}${msg ? '?text=' + encodeURIComponent(msg) : ''}`
  };
}

const FALLBACK = makeSite(EMPTY);
export const useSite = () => useContext(Ctx) || FALLBACK;
