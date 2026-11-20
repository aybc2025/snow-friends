import { useRef } from 'react';
import { useProxy } from '../../hooks/useProxy.js';
import { emojiUrl } from '../../lib/emoji.js';
import css from './memory.module.css';

const MINT = 0x72e3b5;

export function MemoryCard({ card, open, matched, onFlip }) {
  const ref = useRef(null);
  useProxy(ref, { kind: 'card', pic: card.pic, flipBack: true, w: 150, h: 176, faceUp: open || matched, glow: matched, glowColor: MINT });
  const up = open || matched;
  return (
    <button
      ref={ref} type="button" className={css.card} data-skin data-fx-id={`card-${card.id}`} data-matched={matched || undefined}
      aria-label={up ? card.name : 'Hidden card'} aria-pressed={up} onClick={() => onFlip(card.id)}
    >
      <span className={css.inner} data-up={up}>
        <span className={css.back}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" strokeWidth="1.8" strokeLinecap="round" style={{ stroke: 'var(--lilac)' }}>
            {[0, 60, 120].map((a) => <path key={a} d="M12 3v18M9.4 5.2 12 7.6l2.6-2.4M9.4 18.8 12 16.4l2.6 2.4" transform={`rotate(${a} 12 12)`} />)}
          </g></svg>
        </span>
        <span className={css.front}><img src={emojiUrl(card.pic)} alt="" draggable="false" /></span>
      </span>
    </button>
  );
}
