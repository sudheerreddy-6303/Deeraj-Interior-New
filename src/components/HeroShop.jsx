import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSite } from '../lib/site.jsx';
import { api } from '../lib/api.js';
import { money, off, maxStock, ProductMedia, imgs } from '../store/storeUtils.jsx';

// Online store products on the home page top section (Dec 2026).
// Products in stock, featured first, then newest — the same list as Admin → Products.
// Chosen in pages/Home.jsx with HERO_SHOP: 'rail' | 'card' | 'strip' ('' = not shown).

// strip products move slowly left → right (false = the previous still, scrollable row)
const STRIP_MOVE = true;

export function useStoreProducts(limit = 8) {
  const [products, setProducts] = useState(null);
  const [cats, setCats] = useState([]);
  useEffect(() => {
    let alive = true;
    Promise.all([api('/products'), api('/categories')])
      .then(([p, c]) => { if (alive) { setProducts(Array.isArray(p) ? p : []); setCats(Array.isArray(c) ? c : []); } })
      .catch(() => { if (alive) setProducts([]); });
    return () => { alive = false; };
  }, []);
  const catName = useMemo(() => Object.fromEntries(cats.map((c) => [c.code, c.name])), [cats]);
  const list = useMemo(() => (products || [])
    .filter((p) => p.active !== false && maxStock(p) > 0)
    .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, limit), [products, limit]);
  return { list, catName, cats, all: products || [], ready: products !== null };
}

const Arrow = () => <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

/* 1 — "rail": a frosted row of 4 products inside the top section, above the number bar */
export function HeroShopRail() {
  const { list, catName } = useStoreProducts(4);
  if (!list.length) return null;
  return (
    <div className="hs3-rail">
      <div className="hs3-rail-head">
        <b>From our online store</b>
        <Link to="/store">Shop all <Arrow /></Link>
      </div>
      <div className="hs3-rail-list">
        {list.map((p) => {
          const o = off(p);
          return (
            <Link key={p.id} to={`/store/product/${p.id}`} className="hs3-rail-item">
              <span className="hs3-rail-img"><ProductMedia p={p} catName={catName[p.cat]} /></span>
              <span className="hs3-rail-txt"><b>{p.name}</b><span>{money(p.price)}{o > 0 && <em>{o}% off</em>}</span></span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

/* 2 — "card": one product at a time on the right of the photo, changing every few seconds */
export function HeroShopCard() {
  const { list, catName } = useStoreProducts(6);
  const [k, setK] = useState(0);
  useEffect(() => {
    if (list.length < 2) return undefined;
    const id = setTimeout(() => setK((x) => (x + 1) % list.length), 4500);
    return () => clearTimeout(id);
  }, [k, list.length]);
  if (!list.length) return null;
  const p = list[k % list.length];
  const o = off(p);
  return (
    <div className="hs3-card">
      <div className="hs3-card-top"><span>From our online store</span><Link to="/store">Shop all</Link></div>
      <Link key={p.id} to={`/store/product/${p.id}`} className="hs3-card-main">
        <span className="hs3-card-img"><ProductMedia p={p} catName={catName[p.cat]} />{o > 0 && <em>{o}% off</em>}</span>
        <small>{catName[p.cat] || 'Décor'}</small>
        <b>{p.name}</b>
        <span className="hs3-card-price">{money(p.price)}{o > 0 && <s>{money(p.mrp)}</s>}</span>
        <span className="hs3-card-btn">Shop now <Arrow /></span>
      </Link>
      {list.length > 1 && (
        <div className="hs3-card-dots">
          {list.map((x, i) => <button key={x.id} type="button" className={i === k % list.length ? 'on' : ''} onClick={() => setK(i)} aria-label={`Show ${x.name}`} />)}
        </div>
      )}
    </div>
  );
}

/* 3 — "strip": a shop section straight under the top section, with category buttons */
// heading style of the shop strip: 'photos' (round category photos), 'tabs' (title left, categories as
// underlined links), 'navy' (dark band); '' = the previous pill buttons. Preview: /?shophead=photos|tabs|navy|old
const STRIP_HEAD = 'photos'; // Dec 2026: round category photos (also 'tabs' or 'navy'; '' = previous pill buttons)
const CAT_PHOTO = { all: '/img/cat-all.jpg', wall: '/img/cat-wall.jpg', sculpt: '/img/cat-sculpt.jpg', furn: '/img/cat-furn.jpg', table: '/img/cat-table.jpg' };

export function HeroShopStrip() {
  const { list, catName, cats, all } = useStoreProducts(8);
  const { img } = useSite();
  const q = new URLSearchParams(useLocation().search).get('shophead');
  const head = q === 'old' ? '' : (['photos', 'tabs', 'navy'].includes(q) ? q : STRIP_HEAD);
  // category photo: Admin → Page images (store.cat.…) → first product photo in it → built-in photo
  const pic = (code) => {
    const own = img(`store.cat.${code}`, ''); if (own && own !== '/') return own;
    const hit = all.find((x) => (code === 'all' || x.cat === code) && imgs(x).length); if (hit) return imgs(hit)[0];
    return CAT_PHOTO[code] ? img(`store.cat.${code}`, CAT_PHOTO[code]) : '';
  };
  const shownCats = cats.filter((c) => all.some((x) => x.cat === c.code)).slice(0, 6);
  const [hold, setHold] = useState(false);
  if (!list.length) return null;
  const reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const move = STRIP_MOVE && list.length >= 3 && !reduce;
  return (
    <section className={'hs3-strip' + (head ? ` sh-${head}-on` : '')}>
      {head === 'navy' && (
        <div className="sh-navy">
          <div className="wrap sh-navy-in">
            <div><p className="sh-eyebrow">Online store</p><h2>Finishing touches for your home</h2><p className="sh-sub">Wall art, mirrors, sculptures, tableware and furniture — delivered across Hyderabad.</p></div>
            <div className="sh-navy-cats">
              {shownCats.map((c) => <Link key={c.code} to={`/store?cat=${c.code}#store-shop`}>{c.name}</Link>)}
              <Link className="sh-navy-all" to="/store">Shop all <Arrow /></Link>
            </div>
          </div>
        </div>
      )}
      <div className="wrap">
        {!head && (
        <div className="hs3-strip-head">
          <div>
            <h2>Shop our online store</h2>
            <p>Wall art, mirrors, sculptures, tableware and furniture — delivered across Hyderabad.</p>
          </div>
          <div className="hs3-strip-cats">
            {cats.slice(0, 5).map((c) => <Link key={c.code} to={`/store?cat=${c.code}#store-shop`}>{c.name}</Link>)}
            <Link className="all" to="/store">Shop all <Arrow /></Link>
          </div>
        </div>
        )}
        {head === 'photos' && (
          <div className="sh-photos">
            <div className="sh-top">
              <div><p className="sh-eyebrow">Online store</p><h2>Shop décor for your home</h2></div>
              <Link className="sh-all" to="/store">View all products <Arrow /></Link>
            </div>
            <div className="sh-circles">
              {shownCats.map((c) => (
                <Link key={c.code} to={`/store?cat=${c.code}#store-shop`} className="sh-circle">
                  <span className="sh-circle-img">{pic(c.code) ? <img src={pic(c.code)} alt="" loading="lazy" /> : <b>{c.name.slice(0, 1)}</b>}</span>
                  <span>{c.name}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
        {head === 'tabs' && (
          <div className="sh-tabs">
            <div>
              <p className="sh-eyebrow">Online store</p>
              <h2>Shop our online store</h2>
              <p className="sh-sub">Wall art, mirrors, sculptures, tableware and furniture — delivered across Hyderabad.</p>
            </div>
            <nav className="sh-tablist" aria-label="Store categories">
              {shownCats.map((c) => <Link key={c.code} to={`/store?cat=${c.code}#store-shop`}>{c.name}</Link>)}
              <Link className="sh-tab-all" to="/store">Shop all <Arrow /></Link>
            </nav>
          </div>
        )}
        {/* moving row (Dec 2026): bigger products gliding left → right, paused on hover / touch.
            Set STRIP_MOVE = false at the top of this file for the previous still, scrollable row. */}
        <div className={'hs3-strip-list' + (move ? ' is-moving' : '')} onTouchStart={() => setHold(true)} onTouchEnd={() => setHold(false)}>
          <div className={'hs3-strip-track' + (hold ? ' is-held' : '')} style={move ? { animationDuration: `${list.length * 6}s` } : undefined}>
          {(move ? [...list, ...list] : list).map((p, n) => {
            const o = off(p);
            const copy = move && n >= list.length;
            return (
              <Link key={`${p.id}-${n}`} to={`/store/product/${p.id}`} className="hs3-strip-item" aria-hidden={copy || undefined} tabIndex={copy ? -1 : undefined}>
                <span className="hs3-strip-img"><ProductMedia p={p} catName={catName[p.cat]} />{o > 0 && <em>{o}% off</em>}</span>
                <small>{catName[p.cat] || 'Décor'}</small>
                <b>{p.name}</b>
                <span className="hs3-strip-price">{money(p.price)}{o > 0 && <s>{money(p.mrp)}</s>}</span>
              </Link>
            );
          })}
          </div>
        </div>
      </div>
    </section>
  );
}
