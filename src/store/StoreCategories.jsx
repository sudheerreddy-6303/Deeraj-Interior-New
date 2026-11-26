import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../lib/api.js';
import { imgs } from './storeUtils.jsx';
import { useSite } from '../lib/site.jsx';

// Look of the category bar: 'circles' (round photos), 'cards' (photo cards), 'tabs' (simple text tabs),
// 'chips' (the previous pill buttons). Preview any of them with ?cats=circles / cards / tabs / chips.
const CAT_STYLE = 'circles';
// built-in category photos, used until a category has product photos (or an admin photo)
const BUILT_IN = { all: '/img/cat-all.jpg', wall: '/img/cat-wall.jpg', sculpt: '/img/cat-sculpt.jpg', furn: '/img/cat-furn.jpg', table: '/img/cat-table.jpg' };

// Category bar at the top of the Online Store. Categories and counts come from the database,
// so a new category added in Admin → Products appears here automatically.
// Clicking one opens the product list below, filtered to that category.
const ICON = {
  all: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  wall: <><rect x="3" y="4" width="18" height="14" rx="1.5" /><path d="m6 15 4-4 3 3 2-2 3 3" /><circle cx="15.5" cy="8.5" r="1.3" /></>,
  sculpt: <><path d="M9 3h6M10 3v3c-2.5 1.5-4 4-4 7 0 4.5 2.7 8 6 8s6-3.5 6-8c0-3-1.5-5.5-4-7V3" /><path d="M7 12h10" /></>,
  furn: <><path d="M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3" /><path d="M3 12a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3z" /><path d="M5 17v2M19 17v2" /></>,
  table: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /></>,
  light: <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" />,
  other: <><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" /><circle cx="8" cy="8" r="1.5" /></>
};

export default function StoreCategories() {
  const { search } = useLocation();
  const { img } = useSite();
  const look = new URLSearchParams(search).get('cats') || CAT_STYLE;
  const active = new URLSearchParams(search).get('cat') || 'all';
  const [cats, setCats] = useState(null);

  useEffect(() => {
    let alive = true;
    Promise.all([api('/categories'), api('/products')])
      .then(([c, p]) => {
        if (!alive) return;
        const count = (code) => p.filter((x) => x.cat === code).length;
        // photo for each category: the first product photo in it (can be replaced in Admin → Page images)
        const photo = (code) => { const hit = p.find((x) => (code === 'all' || x.cat === code) && imgs(x).length); return hit ? imgs(hit)[0] : ''; };
        setCats([{ code: 'all', name: 'All products', n: p.length, photo: photo('all') }, ...c.map((x) => ({ ...x, n: count(x.code), photo: photo(x.code) })).filter((x) => x.n > 0)]);
      })
      .catch(() => alive && setCats([]));
    return () => { alive = false; };
  }, []);

  if (cats && cats.length <= 1) return null; // nothing to choose from yet
  const href = (c) => (c.code === 'all' ? '/store' : `/store?cat=${encodeURIComponent(c.code)}`) + '#store-shop';
  const Ico = ({ c, s = 26 }) => <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{ICON[c.code] || ICON.other}</svg>;
  // admin photo → first product photo → icon
  // admin photo → first product photo → built-in category photo (real Deeraj photos) → icon
  const pic = (c) => { const own = img(`store.cat.${c.code}`, ''); return own && own !== '/' ? own : c.photo || (BUILT_IN[c.code] ? img(`store.cat.${c.code}`, BUILT_IN[c.code]) : ''); };
  if (look !== 'chips') {
    return (
      <nav className={`sc2 sc2-${look}`} aria-label="Shop by category">
        <div className="wrap">
          {look !== 'tabs' && <h2 className="sc2-h">Shop by category</h2>}
          <div className="sc2-list">
            {!cats
              ? Array.from({ length: 6 }).map((_, i) => <span key={i} className="sc2-item sc2-skel" aria-hidden="true" />)
              : cats.map((c) => {
                const on = active === c.code;
                const ph = pic(c);
                return (
                  <Link key={c.code} to={href(c)} className={'sc2-item' + (on ? ' on' : '')} aria-current={on ? 'true' : undefined}>
                    {look !== 'tabs' && (
                      <span className="sc2-ph">{ph ? <img src={ph} alt="" loading="lazy" /> : <span className="sc2-ic"><Ico c={c} s={look === 'cards' ? 34 : 30} /></span>}</span>
                    )}
                    <span className="sc2-txt"><b>{c.name}</b><small>{c.n} {c.n === 1 ? 'item' : 'items'}</small></span>
                  </Link>
                );
              })}
          </div>
        </div>
      </nav>
    );
  }
  return (
    <nav className="sc-bar" aria-label="Shop by category">
      <div className="wrap">
        <div className="sc-row">
          <span className="sc-title">Shop by category</span>
          <div className="sc-list">
            {!cats
              ? Array.from({ length: 5 }).map((_, i) => <span key={i} className="sc-item sc-skel" aria-hidden="true" />)
              : cats.map((c) => (
                <Link key={c.code} to={(c.code === 'all' ? '/store' : `/store?cat=${encodeURIComponent(c.code)}`) + '#store-shop'}
                  className={'sc-item' + (active === c.code ? ' on' : '')} aria-current={active === c.code ? 'true' : undefined}>
                  <span className="sc-ic"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{ICON[c.code] || ICON.other}</svg></span>
                  <span className="sc-txt"><b>{c.name}</b><small>{c.n} {c.n === 1 ? 'item' : 'items'}</small></span>
                </Link>
              ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
