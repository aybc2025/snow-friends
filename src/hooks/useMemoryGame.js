import { useCallback, useEffect, useRef, useState } from 'react';
import { useSettings } from './useSettings.js';
import { useProgress } from './useProgress.js';
import { levelFor } from '../config/levels.js';
import { MISMATCH_FLIP_BACK_MS } from '../config/constants.js';
import { buildDeck } from '../lib/pickRound.js';
import { emit } from '../lib/events.js';

/** Match engine: 0, 1 or 2 cards open; a wrong pair flips back after 1.2 s (slow on purpose, age 4). */
export function useMemoryGame() {
  const [settings] = useSettings();
  const { progress } = useProgress();
  const [state, setState] = useState(null); // { key, deck, open, matched }
  const live = useRef(null);
  const timer = useRef(0);
  const input = useRef({}); input.current = { settings, progress };
  const commit = (next) => { live.current = next; setState(next); };

  const newBoard = useCallback(() => {
    clearTimeout(timer.current);
    const { settings: s, progress: p } = input.current;
    const level = levelFor(p.rounds.memory, s.pinnedLevel.memory);
    commit({ key: `m${Date.now()}`, level, deck: buildDeck(level), open: [], matched: [], busy: false });
  }, []);

  useEffect(() => { newBoard(); return () => clearTimeout(timer.current); }, [newBoard]);

  const flip = useCallback((id) => {
    const cur = live.current;
    if (!cur || cur.busy || cur.open.includes(id) || cur.matched.includes(id)) return;
    const open = [...cur.open, id];
    emit('card:flip', { id });
    if (open.length < 2) { commit({ ...cur, open }); return; }
    const [a, b] = open.map((cid) => cur.deck.find((c) => c.id === cid));
    if (a.key === b.key) {
      const matched = [...cur.matched, a.id, b.id];
      commit({ ...cur, open: [], matched });
      emit('card:match', { ids: [a.id, b.id] });
      if (matched.length === cur.deck.length) emit('round:win', { game: 'memory' });
    } else {
      commit({ ...cur, open, busy: true });
      timer.current = setTimeout(() => {
        const now = live.current; if (!now) return;
        commit({ ...now, open: [], busy: false }); emit('card:mismatch', { ids: [a.id, b.id] });
      }, MISMATCH_FLIP_BACK_MS);
    }
  }, []);

  return {
    board: state, flip, newBoard,
    won: !!state && state.matched.length === state.deck.length,
  };
}
