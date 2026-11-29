import { useEffect, useRef } from 'react';
import { useCountGame } from '../../hooks/useCountGame.js';
import { useProgress } from '../../hooks/useProgress.js';
import { useProxy } from '../../hooks/useProxy.js';
import { groupFace, PicGroup } from '../ui/PicGroup.jsx';
import { GameHud, NextButton } from '../ui/Hud.jsx';
import { Icon } from '../ui/Icon.jsx';
import css from './count.module.css';

const MINT = 0x72e3b5;
const PIC_W = 540, PIC_H = 250, NUM_W = 140, NUM_H = 160;

function Answer({ value, index, dim, glow, onTap }) {
  const ref = useRef(null);
  useProxy(ref, { kind: 'card', text: String(value), w: NUM_W, h: NUM_H, faceUp: true, dim, glow, glowColor: MINT });
  return (
    <button ref={ref} type="button" className={css.num} data-skin data-fx-id={`count-${index}`} data-dim={dim || undefined} data-glow={glow || undefined}
      aria-label={String(value)} onClick={() => onTap(index)}>
      <span aria-hidden="true">{value}</span>
    </button>
  );
}

export function CountScreen({ onHome }) {
  const { round, tap, ask, newRound, won, hintIndex } = useCountGame();
  const { roundDone } = useProgress();
  const pic = useRef(null);
  useEffect(() => { if (won) roundDone('count'); }, [won]); // eslint-disable-line react-hooks/exhaustive-deps
  useProxy(pic, round ? { kind: 'card', group: groupFace(round.n, PIC_W, PIC_H).map((p) => ({ ...p, pic: round.thing.pic })), sig: `${round.key}`, w: PIC_W, h: PIC_H, faceUp: true } : { kind: 'card', hidden: true, w: PIC_W, h: PIC_H });
  if (!round) return null;
  return (
    <section className={css.screen} aria-label="Count">
      <GameHud game="count" won={won} onHome={onHome} />
      <button type="button" className={css.ask} onClick={ask} aria-label="How many are there? Tap to hear it again">
        <Icon name="speaker" size={30} /><span aria-hidden="true">?</span>
      </button>
      <div key={round.key} className={css.board}>
        <div ref={pic} className={css.things} data-skin data-fx-id="count-things" role="img" aria-label={`${round.n} ${round.thing.id}`}>
          <PicGroup pic={round.thing.pic} n={round.n} w={PIC_W} h={PIC_H} />
        </div>
        <div className={css.answers}>
          {round.options.map((v, i) => (
            <Answer key={v} value={v} index={i} dim={round.wrong.includes(i)} glow={hintIndex === i || (won && i === round.answerIndex)} onTap={tap} />
          ))}
        </div>
      </div>
      {won && <NextButton onClick={newRound} />}
    </section>
  );
}
