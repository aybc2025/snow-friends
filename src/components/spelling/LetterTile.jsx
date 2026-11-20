import { useState } from 'react';
import { useDragTile } from '../../hooks/useDragTile.js';
import { useProxy } from '../../hooks/useProxy.js';
import css from './spelling.module.css';

/**
 * One letter. The board gives it an anchor (--x/--y); dragging adds an offset (--dx/--dy).
 * A tap and a drag both work; Enter/Space on the focused tile is a tap.
 */
export function LetterTile({ id, letter, x, y, live, placed, hint, onTouch, onTap, onDrop, register }) {
  const [lifted, setLifted] = useState(false);
  const { ref, bind } = useDragTile({ disabled: placed, onTouch, onTap, onDrop, onLift: setLifted });
  useProxy(ref, { kind: 'tile', letter, lifted, ok: placed, hint });
  return (
    <button
      ref={(el) => { ref.current = el; register(id, el); }}
      type="button" className={css.tile} data-skin data-fx-id={`tile-${id}`} data-live={live} data-placed={placed || undefined} data-hint={hint || undefined}
      aria-label={`Letter ${letter}`} aria-disabled={placed || undefined} tabIndex={placed ? -1 : 0}
      style={x == null ? { visibility: 'hidden' } : { '--x': `${x}px`, '--y': `${y}px` }}
      onClick={(e) => { if (e.detail === 0 && !placed) { onTouch(); onTap(); } }}
      {...bind}
    >
      <span>{letter}</span>
    </button>
  );
}
