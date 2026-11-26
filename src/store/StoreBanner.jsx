import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useSite } from '../lib/site.jsx';
import { money, off, ProductMedia } from './storeUtils.jsx';

// Online Store top banner, e-commerce style. Three designs (A, B, C) – the one in use is chosen in pages/Store.jsx.
// Prices and discounts are worked out from the real products, so the offers are always true.
// Photos can be changed in Admin → Website → Page images ("Online Store page").

const shopLink = (cat) => `/store${cat ? `?cat=${cat}` : ''}#store-shop`;

function useStoreData() {
  const [d, setD] = useState({ products: [], cats: [], s: {} });
  useEffect(() => {
    let alive = true;
    Promise.all([api('/products'), api('/categories'), api('/settings')])
      .then(([products, cats, s]) => { if (alive) setD({ products: products || [], cats: cats || [], s: s || {} }); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);
  return useMemo(() => {
    const { products, cats, s } = d;
    const maxOff = products.reduce((m, p) => Math.max(m, off(p)), 0);
    const byCat = cats.map((c) => {
      const list = products.filter((p) => p.cat === c.code);
      return { ...c, count: list.length, from: list.length ? Math.min(...list.map((p) => Number(p.price))) : 0, maxOff: list.reduce((m, p) => Math.max(m, off(p)), 0) };
    }).filter((c) => c.count > 0);
    return { products, cats: byCat, s, maxOff };
  }, [d]);
}

const Ic = ({ d }) => <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">{d}</svg>;

/** Delivery / payment / tracking promises, from the store settings. */
function Trust({ s }) {
  const items = [
    Number(s.freeAbove) > 0 && [<><path d="M3 7h11v8H3zM14 10h4l3 3v2h-7z" /><circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" /></>, `Free delivery above ${money(s.freeAbove)}`, 'Across Hyderabad'],
    s.online && [<><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18M7 15h3" /></>, 'Secure online payment', 'UPI, cards & net banking'],
    s.cod !== false && [<><rect x="2" y="7" width="20" height="11" rx="2" /><circle cx="12" cy="12.5" r="2.5" /></>, 'Cash on delivery', 'Pay when it arrives'],
    [<><path d="M21 16V8l-9-5-9 5v8l9 5z" /><path d="m3.3 7 8.7 5 8.7-5M12 22V12" /></>, 'Spin every piece in 3D', 'See it before you buy']
  ].filter(Boolean);
  return (
    <ul className="sb-trust">
      {items.map(([d, b, t]) => <li key={b}><span><Ic d={d} /></span><div><b>{b}</b><small>{t}</small></div></li>)}
    </ul>
  );
}

/* ---------- A: one large offer banner ---------- */
function BannerA({ data, img }) {
  const { s, maxOff, products } = data;
  const best = [...products].sort((a, b) => off(b) - off(a)).slice(0, 3);
  return (
    <>
      <div className="sb-a">
        <div className="sb-a-txt">
          {maxOff > 0 && <span className="sb-tag">Up to {maxOff}% off</span>}
          <h1>{s.bannerOn && s.bannerTitle ? s.bannerTitle : 'Décor that completes your home'}</h1>
          <p>{s.bannerOn && s.bannerText ? s.bannerText : 'Wall art, mirrors, sculptures and furniture, chosen by our designers and delivered to your door.'}</p>
          <div className="sb-btns">
            <Link className="btn btn-primary" to={shopLink()}>Shop now</Link>
            <a className="btn sb-btn-light" href="#store-shop">View all products</a>
          </div>
          {best.length > 0 && (
            <div className="sb-a-deals">
              {best.map((p) => (
                <Link key={p.id} to={`/store/product/${p.id}`} className="sb-deal">
                  <b>{p.name}</b>
                  <span>{money(p.price)}{off(p) > 0 && <s>{money(p.mrp)}</s>}</span>
                  {off(p) > 0 && <em>{off(p)}% off</em>}
                </Link>
              ))}
            </div>
          )}
        </div>
        <div className="sb-a-img"><img src={img('store.banner.1', '/img/franchise-decor-hd.jpg')} alt="Living room styled with Deeraj décor" /></div>
      </div>
      <Trust s={s} />
    </>
  );
}

/* ---------- B: marketplace grid (1 large + 2 small promos) ---------- */
// previous version of B (fixed text) is kept below, commented out.
/* function BannerB({ data, img }) {
  const { s, cats, maxOff } = data;
  const [c1, c2, c3] = [cats[0], cats[1], cats[2]];
  return (
    <>
      <div className="sb-b">
        <Link to={shopLink()} className="sb-tile sb-tile-lg">
          <img src={img('store.banner.1', '/img/franchise-decor-hd.jpg')} alt="" />
          <span className="sb-tile-txt">
            {maxOff > 0 && <span className="sb-tag">Up to {maxOff}% off</span>}
            <b className="sb-big">{s.bannerOn && s.bannerTitle ? s.bannerTitle : 'Décor that completes your home'}</b>
            <span>{s.bannerOn && s.bannerText ? s.bannerText : 'Designer-picked pieces, delivered across Hyderabad.'}</span>
            <span className="btn btn-primary">Shop now</span>
          </span>
        </Link>
        {[[c1, 'store.banner.2', '/img/franchise-lounge-hd.jpg'], [c2 || c3, 'store.banner.3', '/img/franchise-sofa-hd.jpg']].map(([c, slot, def], i) => (
          <Link key={slot} to={shopLink(c && c.code)} className={`sb-tile sb-tile-sm sb-tile-${i + 2}`}>
            <img src={img(slot, def)} alt="" />
            <span className="sb-tile-txt">
              <b>{c ? c.name : 'New arrivals'}</b>
              <span>{c ? (c.maxOff > 0 ? `Up to ${c.maxOff}% off · from ${money(c.from)}` : `From ${money(c.from)}`) : 'Fresh pieces every month'}</span>
              <span className="sb-link">Shop now →</span>
            </span>
          </Link>
        ))}
      </div>
      <Trust s={s} />
    </>
  );
}

 */
// Texts are edited in Admin → Settings → Store banner (empty field = automatic text).
function BannerB({ data, img, t }) {
  const { s, cats, maxOff } = data;
  const own = (k) => String((t && t(k)) || '').trim();
  const catBy = (k, fallback) => cats.find((c) => c.code === own(k)) || fallback;
  const c1 = catBy('store.b.t2.cat', cats[0]);
  const c2 = catBy('store.b.t3.cat', cats.find((c) => c !== c1) || cats[2]);
  const autoSub = (c) => (c ? (c.maxOff > 0 ? `Up to ${c.maxOff}% off · from ${money(c.from)}` : `From ${money(c.from)}`) : 'Fresh pieces every month');
  const tag = own('store.b.tag') || (maxOff > 0 ? `Up to ${maxOff}% off` : '');
  const showTag = own('store.b.showTag') !== 'no' && tag;
  const title = own('store.b.title') || (s.bannerOn && s.bannerTitle ? s.bannerTitle : 'Décor that completes your home');
  const text = own('store.b.text') || (s.bannerOn && s.bannerText ? s.bannerText : 'Designer-picked pieces, delivered across Hyderabad.');
  const btn = own('store.b.btn') || 'Shop now';
  const tiles = [
    [c1, 'store.banner.2', '/img/franchise-lounge-hd.jpg', 't2'],
    [c2, 'store.banner.3', '/img/franchise-sofa-hd.jpg', 't3']
  ];
  return (
    <>
      <div className="sb-b">
        <Link to={shopLink(own('store.b.cat') || undefined)} className="sb-tile sb-tile-lg">
          <img src={img('store.banner.1', '/img/franchise-decor-hd.jpg')} alt="" />
          <span className="sb-tile-txt">
            {showTag && <span className="sb-tag">{tag}</span>}
            <h1 className="sb-big">{title}</h1>{/* previous: <b> – the store page needs one main heading for SEO */}
            <span>{text}</span>
            <span className="btn btn-primary">{btn}</span>
          </span>
        </Link>
        {tiles.map(([c, slot, def, k], i) => (
          <Link key={slot} to={shopLink(c && c.code)} className={`sb-tile sb-tile-sm sb-tile-${i + 2}`}>
            <img src={img(slot, def)} alt="" />
            <span className="sb-tile-txt">
              <b>{own(`store.b.${k}.title`) || (c ? c.name : 'New arrivals')}</b>
              <span>{own(`store.b.${k}.text`) || autoSub(c)}</span>
              <span className="sb-link">{own(`store.b.${k}.btn`) || 'Shop now'} →</span>
            </span>
          </Link>
        ))}
      </div>
      <Trust s={s} />
    </>
  );
}

/* ---------- C: sliding banner, one slide per category ---------- */
function BannerC({ data, img }) {
  const { s, cats, maxOff } = data;
  const pics = ['/img/franchise-decor-hd.jpg', '/img/franchise-lounge-hd.jpg', '/img/franchise-sofa-hd.jpg', '/img/living-1.jpg'];
  const slides = [
    { key: 'all', title: s.bannerOn && s.bannerTitle ? s.bannerTitle : 'Décor that completes your home', text: s.bannerOn && s.bannerText ? s.bannerText : 'Wall art, mirrors, sculptures and furniture, delivered to your door.', tag: maxOff > 0 ? `Up to ${maxOff}% off` : '', to: shopLink(), cta: 'Shop now' },
    ...cats.slice(0, 3).map((c) => ({ key: c.code, title: c.name, text: `${c.count} piece${c.count > 1 ? 's' : ''} from ${money(c.from)}. Spin them in 3D before you buy.`, tag: c.maxOff > 0 ? `Up to ${c.maxOff}% off` : 'New', to: shopLink(c.code), cta: `Shop ${c.name.toLowerCase()}` }))
  ];
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || slides.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setInterval(() => setI((x) => (x + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, [paused, slides.length]);
  const cur = Math.min(i, slides.length - 1);
  return (
    <>
      <div className="sb-c" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="carousel">
        {slides.map((sl, k) => (
          <div key={sl.key} className={'sb-slide' + (k === cur ? ' is-on' : '')} aria-hidden={k !== cur}>
            <img src={img(`store.banner.${k + 1}`, pics[k % pics.length])} alt="" />
            <div className="sb-slide-txt">
              {sl.tag && <span className="sb-tag">{sl.tag}</span>}
              {k === 0 ? <h1>{sl.title}</h1> : <h2>{sl.title}</h2>}
              <p>{sl.text}</p>
              <Link className="btn btn-primary" to={sl.to} tabIndex={k === cur ? 0 : -1}>{sl.cta}</Link>
            </div>
          </div>
        ))}
        {slides.length > 1 && (
          <>
            <button type="button" className="sb-arrow sb-prev" aria-label="Previous" onClick={() => setI((cur - 1 + slides.length) % slides.length)}>‹</button>
            <button type="button" className="sb-arrow sb-next" aria-label="Next" onClick={() => setI((cur + 1) % slides.length)}>›</button>
            <div className="sb-dots">{slides.map((sl, k) => <button key={sl.key} type="button" aria-label={`Slide ${k + 1}`} aria-pressed={k === cur} onClick={() => setI(k)} />)}</div>
          </>
        )}
      </div>
      <Trust s={s} />
    </>
  );
}

/* ---------- D: photo banner with search and category shortcuts ---------- */
function BannerD({ data, img }) {
  const { s, cats, maxOff } = data;
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const go = (e) => { e.preventDefault(); nav(`/store${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}#store-shop`); };
  return (
    <>
      <div className="sb-d">
        <img src={img('store.banner.1', '/img/franchise-lounge-hd.jpg')} alt="" />
        <div className="sb-d-in">
          {maxOff > 0 && <span className="sb-tag">Up to {maxOff}% off this season</span>}
          <h1>{s.bannerOn && s.bannerTitle ? s.bannerTitle : 'Find the finishing touch for every room'}</h1>
          <form className="sb-search" role="search" onSubmit={go}>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search mirrors, vases, tables…" aria-label="Search products" />
            <button type="submit" className="btn btn-primary">Search</button>
          </form>
          {cats.length > 0 && (
            <div className="sb-d-cats">
              {cats.map((c) => <Link key={c.code} to={shopLink(c.code)}>{c.name}<small>from {money(c.from)}</small></Link>)}
            </div>
          )}
        </div>
      </div>
      <Trust s={s} />
    </>
  );
}

/* ---------- E: light banner with a 2 × 2 product collage ---------- */
function BannerE({ data }) {
  const { s, products, maxOff } = data;
  const picks = [...products].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || off(b) - off(a)).slice(0, 4);
  return (
    <>
      <div className="sb-e">
        <div className="sb-e-txt">
          {maxOff > 0 && <span className="sb-tag sb-tag-brand">Up to {maxOff}% off</span>}
          <h1>{s.bannerOn && s.bannerTitle ? s.bannerTitle : 'New season décor, made for Indian homes'}</h1>
          <p>{s.bannerOn && s.bannerText ? s.bannerText : 'Wall art, mirrors, sculptures and furniture picked by our interior designers. Order in a minute, pay online or on delivery.'}</p>
          <div className="sb-btns">
            <Link className="btn btn-primary" to={shopLink()}>Shop now</Link>
            <Link className="btn btn-outline" to="/3d-design">See designs in 3D</Link>
          </div>
          <div className="sb-e-stats">
            <div><b>{products.length}+</b><span>pieces in stock</span></div>
            {Number(s.freeAbove) > 0 && <div><b>Free</b><span>delivery above {money(s.freeAbove)}</span></div>}
            <div><b>3D</b><span>view before you buy</span></div>
          </div>
        </div>
        <div className="sb-e-grid">
          {picks.map((p) => (
            <Link key={p.id} to={`/store/product/${p.id}`} className="sb-e-card">
              <span className="sb-e-img"><ProductMedia p={p} />{off(p) > 0 && <em>{off(p)}% off</em>}</span>
              <span className="sb-e-meta"><b>{p.name}</b><span>{money(p.price)}{off(p) > 0 && <s>{money(p.mrp)}</s>}</span></span>
            </Link>
          ))}
        </div>
      </div>
      <Trust s={s} />
    </>
  );
}

/* ---------- F: deal of the day (the product with the biggest discount) ---------- */
function BannerF({ data, img }) {
  const { s, products } = data;
  const deal = [...products].sort((a, b) => off(b) - off(a))[0];
  const more = [...products].filter((p) => !deal || p.id !== deal.id).sort((a, b) => off(b) - off(a)).slice(0, 3);
  return (
    <>
      <div className="sb-f">
        <div className="sb-f-main">
          <img className="sb-f-bg" src={img('store.banner.1', '/img/franchise-decor-hd.jpg')} alt="" />
          <div className="sb-f-txt">
            <span className="sb-tag">Deal of the day</span>
            {deal ? (
              <>
                <h1>{deal.name}</h1>
                <div className="sb-f-price"><b>{money(deal.price)}</b>{off(deal) > 0 && <><s>{money(deal.mrp)}</s><em>Save {money(deal.mrp - deal.price)} ({off(deal)}% off)</em></>}</div>
                <div className="sb-btns">
                  <Link className="btn btn-primary" to={`/store/product/${deal.id}`}>Buy now</Link>
                  <Link className="btn sb-btn-light" to={shopLink()}>See all deals</Link>
                </div>
              </>
            ) : <h1>Today's best deals</h1>}
          </div>
          {deal && <Link to={`/store/product/${deal.id}`} className="sb-f-prod" aria-label={deal.name}><ProductMedia p={deal} /></Link>}
        </div>
        <div className="sb-f-side">
          <b className="sb-f-side-h">More deals</b>
          {more.map((p) => (
            <Link key={p.id} to={`/store/product/${p.id}`} className="sb-f-item">
              <span className="sb-f-thumb"><ProductMedia p={p} /></span>
              <span><b>{p.name}</b><span>{money(p.price)}{off(p) > 0 && <s>{money(p.mrp)}</s>}</span>{off(p) > 0 && <em>{off(p)}% off</em>}</span>
            </Link>
          ))}
          <Link className="sb-link sb-f-all" to={shopLink()}>View all products →</Link>
        </div>
      </div>
      <Trust s={s} />
    </>
  );
}

export default function StoreBanner({ design = 'A' }) {
  const data = useStoreData();
  const { img, t } = useSite();
  const B = { A: BannerA, B: BannerB, C: BannerC, D: BannerD, E: BannerE, F: BannerF }[design] || BannerA;
  return (
    <section className="sb-sec">
      <div className="wrap">
        <span className="crumbs sb-crumbs"><Link to="/">Home</Link>{' / Online Store'}</span>
        <B data={data} img={img} t={t} />
      </div>
    </section>
  );
}
