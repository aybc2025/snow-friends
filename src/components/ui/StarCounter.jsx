import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';
import css from './ui.module.css';

export function StarCounter({ value }) {
  const [bump, setBump] = useState(0);
  const prev = useRef(value);
  useEffect(() => { if (value > prev.current) setBump((n) => n + 1); prev.current = value; }, [value]);
  return (
    <div className={css.stars} role="status" aria-label={`${value} stars`}>
      <span key={bump} className={bump ? css.starsBump : undefined} style={{ display: 'inline-flex' }}><Icon name="star" size={30} /></span>
      <span>{value}</span>
    </div>
  );
}
