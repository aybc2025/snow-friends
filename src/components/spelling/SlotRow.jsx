import { useRef } from 'react';
import { useProxy } from '../../hooks/useProxy.js';
import css from './spelling.module.css';

function Slot({ index, letter, ghost, filled, hint, register }) {
  const ref = useRef(null);
  useProxy(ref, { kind: 'slot', hint, hidden: filled });
  return (
    <div ref={(el) => { ref.current = el; register(index, el); }} className={css.slot} data-skin data-fx-id={`slot-${index}`} data-hint={hint || undefined} data-filled={filled || undefined} aria-hidden="true">
      {ghost && !filled && <span data-keep className={css.ghost}>{letter}</span>}
    </div>
  );
}

export function SlotRow({ letters, placed, ghost, hintSlot, register }) {
  return (
    <div className={css.slots}>
      {letters.map((letter, i) => <Slot key={i} index={i} letter={letter} ghost={ghost} filled={!!placed[i]} hint={hintSlot === i} register={register} />)}
    </div>
  );
}
