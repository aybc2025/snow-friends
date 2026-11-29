import { useRef, useState } from 'react';
import { useProxy } from '../../hooks/useProxy.js';
import { useSound } from '../../hooks/useSound.js';
import { useView } from '../../hooks/useView.js';
import { useStage } from '../../hooks/useStage.js';
import { PIC } from '../../data/pictures.js';
import { emojiUrl } from '../../lib/emoji.js';
import { PORTAL_TINT } from '../../config/tints.js';
import { HomeHud } from '../ui/Hud.jsx';
import css from './home.module.css';

const GAME_CARDS = [
  { id: 'spell', label: 'Spell', pic: PIC.apple, bg: PORTAL_TINT.spell },
  { id: 'memory', label: 'Match', pic: PIC.snowflake, bg: PORTAL_TINT.memory },
  { id: 'odd', label: 'Odd one', pic: PIC.owl, bg: PORTAL_TINT.odd },
  { id: 'count', label: 'Count', pic: PIC.banana, bg: PORTAL_TINT.count },
  { id: 'more', label: 'More', pic: PIC.grapes, bg: PORTAL_TINT.more },
];

function Portal({ card, w, h, onGo }) {
  const ref = useRef(null);
  const { runtime } = useStage();
  useProxy(ref, { kind: 'portal', pic: card.pic, label: card.label, w, h, frontBg: card.bg });
  return (
    <button
      ref={ref} type="button" className={css.portal} data-skin data-fx-id={`portal-${card.id}`} aria-label={card.label}
      style={{ inlineSize: `calc(${w}px * var(--u))`, blockSize: `calc(${h}px * var(--u))`, '--bg-a': card.bg[0], '--bg-b': card.bg[1] }}
      onClick={() => onGo(card.id, ref.current, !!runtime)}
    >
      <img src={emojiUrl(card.pic)} alt="" className={css.pic} draggable="false" />
      <span className={css.label}>{card.label}</span>
    </button>
  );
}

export function HomeScreen({ onGo, onParent }) {
  const view = useView();
  const { runtime } = useStage();
  const sound = useSound();
  const [busy, setBusy] = useState(false);
  const dims = view.portrait ? { w: 470, h: 140 } : { w: 184, h: 300 };

  const go = (id, el, has3d) => {
    if (busy) return;
    setBusy(true); sound('tap');
    if (has3d && runtime) runtime.hopEl(el); else { el.dataset.fxAnim = 'hop'; }
    setTimeout(() => { setBusy(false); onGo(id); }, 260);
  };

  return (
    <section className={css.screen} aria-label="Snow Friends">
      <HomeHud onParent={onParent} />
      <h1 className={css.title}>Snow Friends</h1>
      <div className={css.row}>
        {GAME_CARDS.map((c) => <Portal key={c.id} card={c} w={dims.w} h={dims.h} onGo={go} />)}
      </div>
    </section>
  );
}
