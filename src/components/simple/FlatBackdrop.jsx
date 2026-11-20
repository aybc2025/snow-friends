import css from './simple.module.css';

const FLAKES = [8, 17, 26, 35, 47, 58, 66, 75, 84, 92];

/** The Simple-mode world: a dusk sky, a moon, a few falling flakes and two snowy hills. Pure CSS/SVG. */
export function FlatBackdrop() {
  return (
    <div className={css.backdrop} aria-hidden="true">
      <div className={css.moon} />
      {FLAKES.map((x, i) => <span key={x} className={css.flake} style={{ '--fx': `${x}%`, '--fd': `${6 + (i % 4) * 1.5}s`, '--fl': `${-i * 0.9}s` }} />)}
      <svg className={css.hills} viewBox="0 0 1000 300" preserveAspectRatio="none">
        <path d="M0 150 C 160 70 300 70 470 140 S 800 110 1000 70 V300 H0z" style={{ fill: 'var(--lilac)' }} />
        <path d="M0 210 C 200 150 380 160 560 205 S 860 190 1000 160 V300 H0z" style={{ fill: 'var(--snow)' }} />
        <path d="M0 262 C 250 235 520 245 1000 225 V300 H0z" style={{ fill: 'var(--snow-edge)' }} />
      </svg>
    </div>
  );
}
