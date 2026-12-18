// Google (Dec 2026): runs after `vite build`. For every main page it writes dist/<page>/index.html with that
// page's own title, description, canonical address and a short text with links, so Google and WhatsApp/Facebook
// previews see the right page even before the app starts. The app then loads exactly as before.
// It also writes dist/app.html (no fixed canonical) for all other addresses such as product pages.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(here, '..', 'dist');
const seo = fs.readFileSync(path.join(here, '..', 'src', 'lib', 'seo.jsx'), 'utf8');
const SITE = (process.env.VITE_SITE_URL || (seo.match(/VITE_SITE_URL \|\| '([^']+)'/) || [])[1] || 'https://www.deerajinteriors.com').replace(/\/$/, '');
const block = seo.slice(seo.indexOf('const PAGES = {') + 'const PAGES = '.length);
const PAGES = new Function(`return ${block.slice(0, block.indexOf('\n};') + 2)}`)();
const DEFAULT_IMG = (seo.match(/const DEFAULT_IMG = '([^']+)'/) || [])[1] || '/img/living-1.jpg';

const NAV = [['/', 'Home'], ['/about', 'About us'], ['/services', 'Services'], ['/commercial-projects', 'Commercial projects'], ['/factory', 'Modular factory'], ['/projects', 'Projects'], ['/gallery', 'Gallery'], ['/3d-design', '3D design'], ['/store', 'Online store'], ['/franchise', 'Franchise'], ['/contact', 'Contact us']];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = (u) => (/^https?:/i.test(u) ? u : SITE + u);

const base = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const setTag = (html, re, tag) => (re.test(html) ? html.replace(re, tag) : html.replace('</head>', `    ${tag}\n  </head>`));

function page(route, [title, description, image]) {
  const url = SITE + (route === '/' ? '/' : route);
  let h = base;
  h = h.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  h = setTag(h, /<meta name="description"[^>]*>/, `<meta name="description" content="${esc(description)}" />`);
  h = setTag(h, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}" />`);
  h = setTag(h, /<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${url}" />`);
  h = setTag(h, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(title)}" />`);
  h = setTag(h, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(description)}" />`);
  h = setTag(h, /<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${abs(image || DEFAULT_IMG)}" />`);
  h = setTag(h, /<meta name="twitter:image"[^>]*>/, `<meta name="twitter:image" content="${abs(image || DEFAULT_IMG)}" />`);
  const heading = title.split(/ [|–] /)[0];
  const text = `<div class="visually-hidden"><h1>${esc(heading)}</h1><p>${esc(description)}</p><nav aria-label="Pages">${NAV.map(([href, name]) => `<a href="${href}">${esc(name)}</a>`).join(' ')}</nav></div>`;
  return h.replace('<div id="root"></div>', `<div id="root">${text}</div>`);
}

let n = 0;
for (const [route, info] of Object.entries(PAGES)) {
  const html = page(route, info);
  const out = route === '/' ? path.join(dist, 'index.html') : path.join(dist, route.slice(1), 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html); n++;
}
// fallback for every other address (product pages, old links): no canonical pointing at the home page
fs.writeFileSync(path.join(dist, 'app.html'), base.replace(/\s*<link rel="canonical"[^>]*>/, ''));
console.log(`[prerender] ${n} pages ready for Google (${SITE}) + app.html`);
