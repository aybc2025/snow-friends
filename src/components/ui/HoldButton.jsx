import { useEffect, useRef, useState } from 'react';
import { HOLD_TO_OPEN_MS } from '../../config/constants.js';
import { Icon } from './Icon.jsx';
import css from './ui.module.css';

/** Opens the parent area only after a 2 s hold (fills slowly, lets go at once). Space/Enter held works too. */
export function HoldButton({ onComplete, label }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef(0);
  const done = useRef(onComplete); done.current = onComplete;
  const stop = () => { clearTimeout(timer.current); timer.current = 0; setHolding(false); };
  const start = () => {
    if (timer.current) return;
    setHolding(true);
    timer.current = setTimeout(() => { timer.current = 0; setHolding(false); done.current(); }, HOLD_TO_OPEN_MS);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  const key = (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } };
  return (
    <button
      type="button" className={`${css.round} ${css.ghost} ${css.hold} ${holding ? css.holding : ''}`}
      aria-label={label}
      onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
      onKeyDown={key} onKeyUp={stop} onBlur={stop} onContextMenu={(e) => e.preventDefault()}
    >
      <Icon name="gear" size={30} />
      <svg className={css.holdRing} viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" pathLength="100" /></svg>
    </button>
  );
}
