import { useCallback, useEffect, useRef, useState } from 'react';
import { useSettings } from './useSettings.js';
import { useProgress } from './useProgress.js';
import { levelFor } from '../config/levels.js';
import { buildMore } from '../lib/pickRound.js';
import { emit } from '../lib/events.js';

/** More engine: two groups, tap the one with more. A wrong tap dims it, which leaves the right one to tap. */
export function useMoreGame() {
  const [settings] = useSettings();
  const { progress } = useProgress();
  const [state, setState] = useState(null); // { key, level, groups, moreIndex, wrong, done }
  const live = useRef(null);
  const input = useRef({}); input.current = { settings, progress };
  const commit = (next) => { live.current = next; setState(next); };

  const newRound = useCallback(() => {
    const { settings: s, progress: p } = input.current;
    const level = levelFor(p.rounds.more, s.pinnedLevel.more);
    const r = buildMore(level, Math.random, live.current ? { counts: live.current.counts, ids: live.current.ids } : null);
    commit({ key: `r${Date.now()}`, level, ...r, wrong: [], done: false });
    emit('more:ask');
  }, []);

  useEffect(() => { newRound(); }, [newRound]);

  const tap = useCallback((index) => {
    const cur = live.current;
    if (!cur || cur.done || cur.wrong.includes(index)) return;
    if (index === cur.moreIndex) {
      commit({ ...cur, done: true }); emit('more:correct', { index }); emit('round:win', { game: 'more' });
    } else {
      commit({ ...cur, wrong: [...cur.wrong, index] }); emit('more:wrong', { index });
    }
  }, []);

  const ask = useCallback(() => emit('more:ask'), []);
  return { round: state, tap, ask, newRound, won: !!state && state.done, hintIndex: state && !state.done && state.wrong.length >= 1 ? state.moreIndex : -1 };
}
