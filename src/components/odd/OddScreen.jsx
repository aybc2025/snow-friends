import { useEffect } from 'react';
import { useOddOne } from '../../hooks/useOddOne.js';
import { useProgress } from '../../hooks/useProgress.js';
import { GameHud, NextButton } from '../ui/Hud.jsx';
import { Icon } from '../ui/Icon.jsx';
import { OddCard } from './OddCard.jsx';
import css from './odd.module.css';

export function OddScreen({ onHome }) {
  const { round, tap, ask, newRound, won, hintIndex } = useOddOne();
  const { roundDone } = useProgress();
  useEffect(() => { if (won) roundDone('odd'); }, [won]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!round) return null;
  return (
    <section className={css.screen} aria-label="Odd one">
      <GameHud game="odd" won={won} onHome={onHome} />
      <button type="button" className={css.ask} onClick={ask} aria-label="Which one is different? Tap to hear it again">
        <Icon name="speaker" size={30} /><span aria-hidden="true">?</span>
      </button>
      <div key={round.key} className={css.grid}>
        {round.items.map((it, i) => (
          <OddCard
            key={it.key} item={it} index={i} wrongTap={round.wrong.includes(i)}
            glow={hintIndex === i || (won && i === round.oddIndex)} onTap={tap}
          />
        ))}
      </div>
      {won && <NextButton onClick={newRound} />}
    </section>
  );
}
