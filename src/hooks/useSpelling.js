import { useCallback, useEffect, useRef, useState } from 'react';
import { useSettings } from './useSettings.js';
import { useProgress } from './useProgress.js';
import { useIdleHint } from './useIdleHint.js';
import { levelFor } from '../config/levels.js';
import { IDLE_HINT_MS } from '../config/constants.js';
import { pickWord } from '../lib/pickRound.js';
import { shuffleDifferent } from '../lib/shuffle.js';
import { emit } from '../lib/events.js';

/**
 * Spell engine. A tile fits a free slot when the letters match (duplicate letters are
 * interchangeable). Tapping tries the first free slot; dropping tries the slot under the finger.
 * It reports with events (tile:place, round:win); it never touches the screen or effects.
 */
export function useSpelling() {
  const [settings] = useSettings();
  const { progress } = useProgress();
  const [state, setState] = useState(null); // { round, placed, won }
  const live = useRef(null);
  const last = useRef(null);
  const input = useRef({}); input.current = { settings, progress };

  const commit = (next) => { live.current = next; setState(next); };

  const nextRound = useCallback(() => {
    const { settings: s, progress: p } = input.current;
    const level = levelFor(p.rounds.spell, s.pinnedLevel.spell);
    const w = pickWord({ level, seen: p.seen, name: s.childName, last: last.current });
    last.current = w.word;
    const letters = (s.uppercase ? w.word.toUpperCase() : w.word.toLowerCase()).split('');
    const tiles = letters.map((letter, i) => ({ id: `t${i}`, letter }));
    const order = shuffleDifferent(tiles.map((t) => t.id));
    commit({ round: { key: `${w.word}-${Date.now()}`, word: w.word, pic: w.pic, level, letters, tiles, order }, placed: letters.map(() => null), won: false });
  }, []);

  useEffect(() => { nextRound(); }, [nextRound]);

  const placedCount = state ? state.placed.filter(Boolean).length : 0;
  const [idle, poke] = useIdleHint(!!state && !state.won, IDLE_HINT_MS, `${state ? state.round.key : ''}:${placedCount}`);

  const tryPlace = useCallback((tileId, slotIndex = null) => {
    const cur = live.current;
    if (!cur || cur.won || cur.placed.includes(tileId)) return { ok: false, slot: -1 };
    const tile = cur.round.tiles.find((t) => t.id === tileId); if (!tile) return { ok: false, slot: -1 };
    const slot = slotIndex == null ? cur.placed.indexOf(null) : slotIndex;
    poke();
    if (slot < 0 || cur.placed[slot] !== null || cur.round.letters[slot] !== tile.letter) return { ok: false, slot };
    const placed = cur.placed.slice(); placed[slot] = tileId;
    const won = placed.every(Boolean);
    commit({ ...cur, placed, won });
    emit('tile:place', { id: tileId, slot });
    if (won) emit('round:win', { game: 'spell', word: cur.round.word });
    return { ok: true, slot };
  }, [poke]);

  const touch = useCallback((tileId) => {
    const cur = live.current; if (!cur) return;
    const tile = cur.round.tiles.find((t) => t.id === tileId);
    poke(); if (tile) emit('tile:touch', { id: tileId, letter: tile.letter });
  }, [poke]);

  let hint = null;
  if (state && idle && !state.won) {
    const slot = state.placed.indexOf(null);
    const tile = state.round.tiles.find((t) => !state.placed.includes(t.id) && t.letter === state.round.letters[slot]);
    if (slot >= 0 && tile) hint = { slot, tileId: tile.id };
  }
  const ghost = !!state && (settings.ghostLetters === true || (settings.ghostLetters === 'auto' && state.round.level === 1));
  return { round: state && state.round, placed: state ? state.placed : [], won: !!state && state.won, hint, ghost, tryPlace, touch, nextRound };
}
