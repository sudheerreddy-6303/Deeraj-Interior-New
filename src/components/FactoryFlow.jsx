import { useEffect, useState } from 'react';
import { useSite } from '../lib/site.jsx';

// Modular Factory: the 9 production stages in three layouts.
// 'timeline' – vertical timeline, 'stepper' – click-through steps with a detail panel, 'phases' – grouped in 3 phases.
export const STAGES = [
  ['Design & Cutlist', '2D layouts, 3D visualizations, material & hardware specs prepared and converted to CNC-readable data.', ['2D Layout', '3D Viz', 'CNC Data'], <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8M12 17v4M7 13l3-3 2 2 4-4" /></>],
  ['CNC Panel Cutting', 'Plywood, MDF, HDHMR boards precision-cut using CNC panel saws for perfect dimensional accuracy.', ['Panel Saw', 'Nesting', 'Batch'], <><circle cx="12" cy="12" r="7" /><path d="M12 5v3M12 16v3M5 12h3M16 12h3" /><circle cx="12" cy="12" r="2" /></>],
  ['Laminate Pressing', 'Decorative laminates pressed using hot press, cold press & vacuum membrane for bubble-free finish.', ['Hot Press', 'Cold Press', 'Vacuum'], <><rect x="3" y="14" width="18" height="5" rx="1" /><path d="M6 10h12M12 3v7M9 7l3 3 3-3" /></>],
  ['Edge Banding', 'Exposed board edges sealed with premium PVC/ABS tape for moisture protection and superior aesthetics.', ['PVC', 'ABS', 'Moisture Proof'], <><rect x="4" y="5" width="14" height="14" rx="1" /><path d="M18 5h2v14h-2" /></>],
  ['Multi-Boring & Drilling', 'Precision holes drilled for hinges, drawer channels, connectors, shelf supports and assembly fittings.', ['Hinges', 'Drawers', 'Connectors'], <><path d="M12 2v12M9 5h6M10 14h4l-2 6z" /><circle cx="6" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></>],
  ['CNC Routing', 'Decorative cutting, slotting, grooving, handle profiles and custom design patterns executed precisely.', ['Routing', 'Grooving', 'Profiles'], <><path d="M4 18c3-6 5-6 8 0s5 6 8 0" /><path d="M4 8h16M8 4v4M16 4v4" /></>],
  ['Assembly & QC', 'Modules assembled to verify structural strength, alignment, hardware fitting and finish quality before dispatch.', ['Strength', 'Alignment', 'Hardware QC'], <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></>],
  ['Packing & Logistics', 'Each panel packed with protective foam, edge protectors, moisture-resistant wrap and label identification.', ['Foam', 'Edge Guards', 'Labels'], <><path d="M21 16V8l-9-5-9 5v8l9 5z" /><path d="m3.3 7 8.7 5 8.7-5M12 22V12" /></>],
  ['Site Installation', 'On-site team handles module fitting, door alignment, drawer installation and final cleaning.', ['Fitting', 'Alignment', 'Finishing'], <><path d="M3 21h18M5 21V9l7-5 7 5v12" /><path d="M9 21v-6h6v6" /></>]
];
const Ic = ({ d, s = 22 }) => <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{d}</svg>;
const n2 = (i) => String(i + 1).padStart(2, '0');
const Tags = ({ t }) => <span className="ff-tags">{t.map((x) => <i key={x}>{x}</i>)}</span>;

function Timeline() {
  return (
    <ol className="ff-tl">
      {STAGES.map(([title, text, tags, icon], i) => (
        <li key={title} className={i % 2 ? 'r' : 'l'}>
          <span className="ff-tl-dot"><Ic d={icon} /></span>
          <div className="ff-tl-card">
            <small>Stage {n2(i)}</small>
            <h3>{title}</h3>
            <p>{text}</p>
            <Tags t={tags} />
          </div>
        </li>
      ))}
    </ol>
  );
}

function Stepper() {
  const { img } = useSite();
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setInterval(() => setI((x) => (x + 1) % STAGES.length), 4500);
    return () => clearInterval(t);
  }, [auto]);
  const pick = (k) => { setAuto(false); setI((k + STAGES.length) % STAGES.length); };
  const [title, text, tags, icon] = STAGES[i];
  // one picture per stage (illustrations); real factory photos can be uploaded in Admin → Page images → "Modular Factory page"
  // previous: the same few factory photo crops repeated
  const photos = STAGES.map((_, k) => `/img/stages/stage-${k + 1}.svg`);
  return (
    <div className="ff-st">
      <div className="ff-st-bar" role="tablist" aria-label="Production stages">
        <span className="ff-st-line"><span style={{ width: `${(i / (STAGES.length - 1)) * 100}%` }} /></span>
        {STAGES.map(([t], k) => (
          <button key={t} type="button" role="tab" aria-selected={k === i} className={k < i ? 'done' : k === i ? 'on' : ''} onClick={() => pick(k)} aria-label={`Stage ${k + 1}: ${t}`}>
            <b>{k + 1}</b><span>{t}</span>
          </button>
        ))}
      </div>
      <div className="ff-st-panel" role="tabpanel">
        <div className="ff-st-txt">
          <span className="ff-st-ic"><Ic d={icon} s={28} /></span>
          <small>Stage {n2(i)} of 09</small>
          <h3>{title}</h3>
          <p>{text}</p>
          <Tags t={tags} />
          <div className="ff-st-nav">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => pick(i - 1)}>‹ Previous</button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => pick(i + 1)}>Next stage ›</button>
          </div>
        </div>
        <div className="ff-st-img"><img src={img(`factory.stage.${i + 1}`, photos[i])} alt={`${title} at the Deeraj factory`} /></div>
      </div>
    </div>
  );
}

function Phases() {
  const groups = [['Prepare', 'Design and cutting', 0], ['Make', 'Finishing and machining', 3], ['Deliver', 'Checking, packing and fitting', 6]];
  return (
    <div className="ff-ph">
      {groups.map(([name, sub, from], g) => (
        <div className="ff-ph-col" key={name}>
          <div className="ff-ph-head"><span>Phase {g + 1}</span><b>{name}</b><small>{sub}</small></div>
          <ol>
            {STAGES.slice(from, from + 3).map(([title, text, tags, icon], k) => (
              <li key={title}>
                <span className="ff-ph-ic"><Ic d={icon} /></span>
                <div>
                  <small>Stage {n2(from + k)}</small>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <Tags t={tags} />
                </div>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

export default function FactoryFlow({ look = 'stepper' }) {
  if (look === 'timeline') return <Timeline />;
  if (look === 'phases') return <Phases />;
  return <Stepper />;
}
