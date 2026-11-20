import { useCallback, useEffect, useRef, useState } from 'react';
import { useSettings } from './useSettings.js';
import { useProgress } from './useProgress.js';
import { levelFor } from '../config/levels.js';
import { ODD_WRONG_BEFORE_HINT } from '../config/constants.js';
import { buildOdd } from '../lib/pickRound.js';
import { emit } from '../lib/events.js';

/** Odd one engine. A wrong tap dims that card; after two wrong taps the right one sparkles. */
export function useOddOne() {
  const [settings] = useSettings();
  const { progress } = useProgress();
  const [state, setState] = useState(null); // { key, items, oddIndex, wrong, done }
  const live = useRef(null);
  const input = useRef({}); input.current = { settings, progress };
  const commit = (next) => { live.current = next; setState(next); };

  const newRound = useCallback(() => {
    const { settings: s, progress: p } = input.current;
    const level = levelFor(p.rounds.odd, s.pinnedLevel.odd);
    const r = buildOdd(level, Math.random, live.current ? live.current.group : null);
    commit({ key: `o${Date.now()}`, level, ...r, wrong: [], done: false });
    emit('odd:ask');
  }, []);

  useEffect(() => { newRound(); }, [newRound]);

  const tap = useCallback((index) => {
    const cur = live.current;
    if (!cur || cur.done || cur.wrong.includes(index)) return;
    if (index === cur.oddIndex) {
      commit({ ...cur, done: true }); emit('odd:correct', { index }); emit('round:win', { game: 'odd' });
    } else {
      commit({ ...cur, wrong: [...cur.wrong, index] }); emit('odd:wrong', { index });
    }
  }, []);

  const ask = useCallback(() => emit('odd:ask'), []);
  return {
    round: state, tap, ask, newRound,
    won: !!state && state.done,
    hintIndex: state && !state.done && state.wrong.length >= ODD_WRONG_BEFORE_HINT ? state.oddIndex : -1,
  };
}
