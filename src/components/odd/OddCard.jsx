import { useRef } from 'react';
import { useProxy } from '../../hooks/useProxy.js';
import { emojiUrl } from '../../lib/emoji.js';
import css from './odd.module.css';

const MINT = 0x72e3b5;

export function OddCard({ item, index, wrongTap, glow, onTap }) {
  const ref = useRef(null);
  useProxy(ref, { kind: 'card', pic: item.pic, picScale: 0.7 * item.scale, w: 180, h: 210, faceUp: true, dim: wrongTap, glow, glowColor: MINT });
  return (
    <button
      ref={ref} type="button" className={css.card} data-skin data-fx-id={`odd-${index}`} data-dim={wrongTap || undefined} data-glow={glow || undefined}
      aria-label={item.id} onClick={() => onTap(index)}
    >
      <img src={emojiUrl(item.pic)} alt="" draggable="false" style={{ inlineSize: `${68 * item.scale}%`, blockSize: `${68 * item.scale}%` }} />
    </button>
  );
}
