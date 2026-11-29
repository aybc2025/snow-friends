import { useEffect, useRef } from 'react';
import { subscribe } from '../../lib/events.js';
import { actorLayout } from '../../stage/layout.js';
import { useView } from '../../hooks/useView.js';
import css from './simple.module.css';

const skin = (v) => ({ fill: `var(--skin-${v})` });
const fill = (c) => ({ fill: `var(--${c})` });

/** One plait: five alternating ovals hanging from (x, 56), a hair tie and a small tuft. */
function Braid({ x, hair }) {
  return (
    <g>
      {[0, 1, 2, 3, 4].map((i) => (
        <ellipse key={i} cx={x + (i % 2 ? 1.6 : -1.6)} cy={58 + i * 9} rx={5.4 - i * 0.35} ry={5.6} transform={`rotate(${i % 2 ? 22 : -22} ${x} ${58 + i * 9})`} style={{ fill: `var(--${hair})` }} />
      ))}
      <rect x={x - 4} y="100" width="8" height="3.4" rx="1.7" style={fill('saffron')} />
      <ellipse cx={x} cy="106" rx="3.4" ry="4.4" style={{ fill: `var(--${hair})` }} />
    </g>
  );
}

/** `blackBlue`: black top and blue skirt, split at the waist (y = 100) with a saffron belt. */
function Sister({ tone, coat, hair, braids, blackBlue }) {
  const h = { fill: `var(--${hair})` };
  return (
    <svg viewBox="0 0 100 160" className={css.art}>
      <rect x="34" y="118" width="12" height="34" rx="6" style={fill('dusk-700')} /><rect x="54" y="118" width="12" height="34" rx="6" style={fill('dusk-700')} />
      <path d="M26 128 Q30 70 50 70 Q70 70 74 128z" style={fill(blackBlue ? 'dress-blue' : coat)} />
      {blackBlue && <>
        <path d="M29.5 100 Q35.6 70 50 70 Q64.4 70 70.5 100z" style={fill('dress-black')} />
        <rect x="28.5" y="98.5" width="43" height="3.4" rx="1.7" style={fill('saffron')} />
      </>}
      {braids.map((x) => <Braid key={x} x={x} hair={hair} />)}
      <circle cx="50" cy="52" r="24" style={h} />
      <circle cx="50" cy="57" r="19" style={skin(tone)} />
      <path d="M31 50 Q50 34 69 50 Q50 44 31 50z" style={h} />
      <circle cx="43" cy="58" r="2.4" style={fill('ink')} /><circle cx="57" cy="58" r="2.4" style={fill('ink')} />
      <path d="M44 65 Q50 70 56 65" fill="none" strokeWidth="2" strokeLinecap="round" style={{ stroke: 'var(--coral-edge)' }} />
      <circle cx="39" cy="63" r="3" style={{ fill: 'var(--coral)', opacity: 0.5 }} /><circle cx="61" cy="63" r="3" style={{ fill: 'var(--coral)', opacity: 0.5 }} />
    </svg>
  );
}

function Penguin() {
  return (
    <svg viewBox="0 0 100 160" className={css.art}>
      <ellipse cx="50" cy="96" rx="30" ry="46" style={fill('dusk-900')} />
      <ellipse cx="50" cy="104" rx="19" ry="33" style={fill('snow')} />
      <circle cx="42" cy="68" r="4" style={fill('snow')} /><circle cx="58" cy="68" r="4" style={fill('snow')} />
      <circle cx="43" cy="69" r="1.8" style={fill('ink')} /><circle cx="57" cy="69" r="1.8" style={fill('ink')} />
      <path d="M44 76 L56 76 L50 85z" style={fill('saffron')} />
      <ellipse cx="38" cy="144" rx="10" ry="4" style={fill('saffron')} /><ellipse cx="62" cy="144" rx="10" ry="4" style={fill('saffron')} />
    </svg>
  );
}

function Snowman() {
  return (
    <svg viewBox="0 0 100 160" className={css.art}>
      <circle cx="50" cy="114" r="34" style={fill('snow')} /><circle cx="50" cy="62" r="25" style={fill('snow')} />
      <path d="M50 114 m-34 0 a34 34 0 0 0 68 0" style={{ fill: 'var(--snow-edge)', opacity: 0.55 }} />
      <rect x="32" y="30" width="36" height="8" rx="3" style={fill('dusk-900')} /><rect x="38" y="12" width="24" height="22" rx="4" style={fill('dusk-900')} />
      <circle cx="43" cy="58" r="2.6" style={fill('ink')} /><circle cx="57" cy="58" r="2.6" style={fill('ink')} />
      <path d="M50 63 L66 67 L50 70z" style={{ fill: 'var(--coral)' }} />
      <path d="M30 84 Q50 96 70 84 L70 94 Q50 106 30 94z" style={fill('coral')} />
      <circle cx="50" cy="112" r="3" style={fill('ink')} /><circle cx="50" cy="128" r="3" style={fill('ink')} />
    </svg>
  );
}

const ART = {
  mira: <Sister tone="a" coat="lilac" hair="hair-silver" braids={[22, 78]} />,
  tali: <Sister tone="a" hair="hair-brown" braids={[78]} blackBlue />,
  penguin: <Penguin />,
  snowman: <Snowman />,
};
const NAMES = Object.keys(ART);

/** The Simple-mode friends: flat SVG, same positions as the 3D ones, small CSS reactions to game events. */
export function FlatCharacters({ screen }) {
  const view = useView();
  const refs = useRef({});
  const lay = actorLayout(screen, view.w, view.h);

  useEffect(() => subscribe((e) => {
    const kind = e.kind === 'round:win' ? 'cheer' : e.kind === 'card:match' || e.kind === 'odd:correct' || e.kind === 'count:correct' || e.kind === 'more:correct' ? 'cheer' : e.kind === 'tile:place' ? 'nod' : null;
    if (!kind) return;
    const targets = kind === 'cheer' && e.kind === 'round:win' ? NAMES : [NAMES[Math.floor(Math.random() * NAMES.length)]];
    targets.forEach((n) => {
      const el = refs.current[n]; if (!el) return;
      el.dataset.react = kind;
      el.addEventListener('animationend', () => { delete el.dataset.react; }, { once: true });
    });
  }), []);

  return (
    <div className={css.cast} aria-hidden="true">
      {NAMES.map((n) => (
        <div key={n} className={css.actor} style={{ '--fx': lay[n][0], '--fh': lay[n][1] }}>
          <div ref={(el) => { refs.current[n] = el; }} className={css.mover}>{ART[n]}</div>
        </div>
      ))}
    </div>
  );
}
