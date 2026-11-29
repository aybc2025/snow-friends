import { useCallback, useEffect, useRef, useState } from 'react';
import { useSettings } from './useSettings.js';
import { useProgress } from './useProgress.js';
import { levelFor } from '../config/levels.js';
import { NUMBER_WORDS } from '../data/mathItems.js';
import { buildCount } from '../lib/pickRound.js';
import { emit } from '../lib/events.js';

const ASK_WRONG_BEFORE_HINT = 2;

/** Count engine: tap the number that says how many. Two wrong taps and the right number sparkles. */
export function useCountGame() {
  const [settings] = useSettings();
  const { progress } = useProgress();
  const [state, setState] = useState(null); // { key, level, n, thing, options, answerIndex, wrong, done }
  const live = useRef(null);
  const input = useRef({}); input.current = { settings, progress };
  const commit = (next) => { live.current = next; setState(next); };

  const sayAsk = (r) => emit('count:ask', { say: 'How many?', n: r.n });

  const newRound = useCallback(() => {
    const { settings: s, progress: p } = input.current;
    const level = levelFor(p.rounds.count, s.pinnedLevel.count);
    const prev = live.current;
    const r = buildCount(level, Math.random, prev ? { n: prev.n, id: prev.thing.id } : null);
    const next = { key: `n${Date.now()}`, level, ...r, wrong: [], done: false };
    commit(next); sayAsk(next);
  }, []);

  useEffect(() => { newRound(); }, [newRound]);

  const tap = useCallback((index) => {
    const cur = live.current;
    if (!cur || cur.done || cur.wrong.includes(index)) return;
    if (index === cur.answerIndex) {
      commit({ ...cur, done: true });
      emit('count:correct', { index });
      emit('round:win', { game: 'count', say: `${NUMBER_WORDS[cur.n]}! Well done!` });
    } else {
      commit({ ...cur, wrong: [...cur.wrong, index] }); emit('count:wrong', { index });
    }
  }, []);

  const ask = useCallback(() => { if (live.current) sayAsk(live.current); }, []);
  return {
    round: state, tap, ask, newRound,
    won: !!state && state.done,
    hintIndex: state && !state.done && state.wrong.length >= ASK_WRONG_BEFORE_HINT ? state.answerIndex : -1,
  };
}
