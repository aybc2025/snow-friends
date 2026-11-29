import { useEffect, useRef } from 'react';
import { useMoreGame } from '../../hooks/useMoreGame.js';
import { useProgress } from '../../hooks/useProgress.js';
import { useProxy } from '../../hooks/useProxy.js';
import { useView } from '../../hooks/useView.js';
import { groupFace, PicGroup } from '../ui/PicGroup.jsx';
import { GameHud, NextButton } from '../ui/Hud.jsx';
import { Icon } from '../ui/Icon.jsx';
import css from './more.module.css';

const MINT = 0x72e3b5;

function Group({ group, index, w, h, sizeN, dim, glow, onTap }) {
  const ref = useRef(null);
  useProxy(ref, { kind: 'card', group: groupFace(group.n, w, h, sizeN).map((p) => ({ ...p, pic: group.pic })), sig: `${group.id}-${group.n}-${sizeN}`, w, h, faceUp: true, dim, glow, glowColor: MINT });
  return (
    <button ref={ref} type="button" className={css.group} data-skin data-fx-id={`more-${index}`} data-dim={dim || undefined} data-glow={glow || undefined}
      aria-label={`${group.n} ${group.id}`} onClick={() => onTap(index)}>
      <PicGroup pic={group.pic} n={group.n} w={w} h={h} sizeN={sizeN} />
    </button>
  );
}

export function MoreScreen({ onHome }) {
  const { round, tap, ask, newRound, won, hintIndex } = useMoreGame();
  const { roundDone } = useProgress();
  const view = useView();
  useEffect(() => { if (won) roundDone('more'); }, [won]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!round) return null;
  const [w, h] = view.portrait ? [520, 300] : [420, 290];
  return (
    <section className={css.screen} aria-label="More">
      <GameHud game="more" won={won} onHome={onHome} />
      <button type="button" className={css.ask} onClick={ask} aria-label="Which one has more? Tap to hear it again">
        <Icon name="speaker" size={30} /><span aria-hidden="true">?</span>
      </button>
      <div key={round.key} className={css.grid} style={{ '--gw': w, '--gh': h }}>
        {round.groups.map((g, i) => (
          <Group key={i} group={g} index={i} w={w} h={h} sizeN={Math.max(...round.counts)} dim={round.wrong.includes(i)} glow={hintIndex === i || (won && i === round.moreIndex)} onTap={tap} />
        ))}
      </div>
      {won && <NextButton onClick={newRound} />}
    </section>
  );
}
