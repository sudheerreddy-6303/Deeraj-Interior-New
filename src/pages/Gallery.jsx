import usePage from '../lib/usePage.js';
import { useSite } from '../lib/site.jsx';
import { FilterTabs, PhotoGrid } from '../components/Lists.jsx';
import GalleryGrid from '../components/GalleryGrid.jsx';

// Photos and videos from Admin → Gallery (true) or only the original fixed photos (false).
const USE_ADMIN_GALLERY = true;

// "Our happy clients" section — hidden on request (Dec 2026). true = show again
const SHOW_CLIENTS = false;

// Gallery page (project photos and customers). The 3D design studio moved to pages/Design3D.jsx (/3d-design).
// Gallery page. Content and layout come from the Deeraj Interiors design; 3D stages and
// animations are attached by usePage() after the page renders.
export default function Gallery() {
  const ref = usePage('gallery');
  const { wa } = useSite(); // WhatsApp number from Admin → Website → Text & contact
  return (
    <div ref={ref} className="page" id="p-gallery" data-page="gallery">
      <section className="section band" style={{ paddingTop: "56px" }} id="gallery-photos">
        <div className="wrap">
          <div className="sec-head">
            <div>
              {/* hidden on request: <p className="eyebrow">Types of interiors</p> */}
              <h1 className="h2">Real Deeraj homes</h1>
            </div>
            {!USE_ADMIN_GALLERY && <FilterTabs group="photos" />}
          </div>
          {USE_ADMIN_GALLERY ? <GalleryGrid /> : <PhotoGrid />}
        </div>
      </section>
      {SHOW_CLIENTS && (
      <section className="section" id="gallery-clients">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="eyebrow">Our customers</p>
              <h2 className="h2">
                {"Our "}
                <span className="hl">happy clients</span>
              </h2>
            </div>
          </div>
          <div className="row g-4 row-cols-1 row-cols-sm-2 row-cols-lg-4" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))" }}>
            <div className="col">
              <div className="client">
                <span className="av">AR</span>
                <b>Mr. Anvesh Reddy</b>
                <span>Alwal, Hyderabad</span>
              </div>
            </div>
            <div className="col">
              <div className="client">
                <span className="av">SK</span>
                <b>Dr. Sunil Kumar</b>
                <span>4BHK home</span>
              </div>
            </div>
            <div className="col">
              <div className="client">
                <span className="av">S</span>
                <b>Mr. Sudhakar</b>
                <span>Full home interiors</span>
              </div>
            </div>
            <div className="col">
              <div className="client">
                <span className="av">K</span>
                <b>Mrs. Kalpana</b>
                <span>Madhapur, Hyderabad</span>
              </div>
            </div>
            <div className="col">
              <div className="client">
                <span className="av">SR</span>
                <b>Mr. Sridhar Reddy</b>
                <span>Trividya College</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      )}
    </div>
  );
}
