import { Link } from 'react-router-dom';
import usePage from '../lib/usePage.js';
import { useLocation } from 'react-router-dom';
import { OfficeSection } from './Services.jsx';
import CommercialV2 from '../components/CommercialV2.jsx';

// Page layout: 'A', 'B' or 'C' (components/CommercialV2.jsx). '' keeps the previous layout below.
// Preview any layout with ?cp=A / ?cp=B / ?cp=C / ?cp=old
const CP_STYLE = 'B'; // chosen Dec 2026 (previous: '' = old layout)

const Svg = ({ children }) => (
  <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);
// Sectors we design and build for: [icon, title, short text, typical work]
export const SECTORS = [
  [<><path d="M3 21h18M5 21V7l7-4 7 4v14" /><path d="M12 9v6M9 12h6" /></>, 'Hospitals & Clinics', 'Hygienic, easy-to-clean interiors that keep patients calm and staff efficient.', ['Reception & waiting areas', 'Consultation & OPD rooms', 'Nurse stations & pharmacy', 'Doctor cabins & storage']],
  [<><path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11v5c3 2 9 2 12 0v-5" /><path d="M22 9v6" /></>, 'Colleges & Universities', 'Durable, modern campuses — we have delivered college interiors such as Trividya College.', ['Classrooms & lecture halls', 'Libraries & reading rooms', 'Labs & staff rooms', 'Admin offices & auditoriums']],
  [<><path d="M4 21V10l8-6 8 6v11" /><path d="M9 21v-6h6v6" /><path d="M10 10h4" /></>, 'Schools', 'Safe, bright and child-friendly spaces with rounded edges and tough finishes.', ['Smart classrooms', 'Activity & play rooms', 'Library & computer labs', 'Principal & staff rooms']],
  [<><rect x="4" y="3" width="16" height="18" rx="1" /><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M11 21v-3h2v3" /></>, 'Corporate Offices', 'Workspaces that reflect your brand and help teams focus and collaborate.', ['Workstations & cabins', 'Conference & meeting rooms', 'Reception & pantry', 'Acoustic & glass partitions']],
  [<><path d="M3 9l2-5h14l2 5" /><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" /><path d="M5 12v9h14v-9" /></>, 'Retail & Showrooms', 'Display-led layouts that show products at their best and guide customers.', ['Display units & shelving', 'Billing counters', 'Trial & storage rooms', 'Brand walls & lighting']],
  [<><path d="M4 3v8a3 3 0 0 0 6 0V3M7 3v18" /><path d="M17 21V3c-2 1-3 3-3 6v5h3" /></>, 'Restaurants & Cafés', 'Warm, durable dining spaces with counters and kitchens built to last.', ['Dining & seating', 'Service & bar counters', 'Kitchen & storage units', 'Feature walls & ceilings']],
  [<><path d="M3 21V8l9-5 9 5v13" /><path d="M3 13h18M8 21v-4h8v4" /></>, 'Hotels & Guest Houses', 'Comfortable rooms and welcoming lobbies with hotel-grade finishes.', ['Guest rooms & wardrobes', 'Lobby & front desk', 'Banquet & lounge areas', 'Furniture packages']],
  [<><path d="M3 10h18L12 4z" /><path d="M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18" /></>, 'Banks & Institutions', 'Secure, professional interiors for banks, trusts and government offices.', ['Counters & cabins', 'Record rooms & storage', 'Waiting areas', 'Board rooms']]
];

// Commercial Projects page (/commercial-projects): offices, retail and commercial interiors,
// with the live 3D office. (Home services — process, turnkey, renovation — are on the About Us page.)
export default function CommercialProjects() {
  const ref = usePage('commercial');
  const q = new URLSearchParams(useLocation().search).get('cp');
  const design = q === 'old' ? '' : (q && ['A', 'B', 'C'].includes(q.toUpperCase()) ? q.toUpperCase() : CP_STYLE);
  if (design) {
    return (
      <div ref={ref} className="page cpx" id="p-services" data-page="commercial">
        <CommercialV2 design={design} sectors={SECTORS} />
        {/* <OfficeSection /> — the long office section is left out of the new layouts */}
      </div>
    );
  }
  return (
    <div ref={ref} className="page" id="p-services" data-page="commercial">
      <section>
        <div className="wrap">
          <div className="hero3d">
            <div className="rise">
              <span className="crumbs">
                <Link to="/">Home</Link>
                {' / Commercial Projects'}
              </span>
              <p className="eyebrow" style={{ marginTop: '18px' }}>Commercial projects</p>
              <h1 className="h1">
                {'Offices, showrooms and '}
                <em className="hl">institutions</em>
              </h1>
              <p className="lead">Office, retail and commercial interiors — designed, made in our own factory and delivered by one team, on time.</p>
              <div className="actions" style={{ marginTop: '26px' }}>
                <Link className="btn btn-primary" to="/contact">Request for a quote</Link>
                <Link className="btn btn-outline" to="/factory#factory-b2b">B2B partnership</Link>
              </div>
            </div>
            <div className="stage" id="st-services">
              <div className="s-load">Loading 3D office…</div>
              <div className="s-hint">
                <span className="live" />
                Live 3D office · drag to look around
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Sectors we work for */}
      <section className="section band cp-sectors" id="commercial-sectors">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="eyebrow">Who we build for</p>
              <h2 className="h2">{'Commercial spaces '}<span className="hl">we design &amp; deliver</span></h2>
              <p className="lead">From hospitals and colleges to schools, offices and showrooms — planned by our designers, made in our own factory and installed by our team.</p>
            </div>
            <Link className="btn btn-primary" to="/contact">Discuss your project</Link>
          </div>
          <div className="cp-grid">
            {SECTORS.map(([ic, title, text, items]) => (
              <article className="cp-card" key={title}>
                <span className="cp-ic"><Svg>{ic}</Svg></span>
                <h3>{title}</h3>
                <p>{text}</p>
                <ul>{items.map((x) => <li key={x}>{x}</li>)}</ul>
              </article>
            ))}
          </div>
          <div className="cp-why">
            <div><b>Own factory</b><span>Furniture made in our 15,000 sq.ft Medchal factory</span></div>
            <div><b>Bulk orders</b><span>Classrooms, wards and workstations in large quantities</span></div>
            <div><b>On-time handover</b><span>Work planned around your academic year or opening date</span></div>
            <div><b>One team</b><span>Design, manufacturing and installation under one roof</span></div>
          </div>
        </div>
      </section>
      <OfficeSection />
    </div>
  );
}
