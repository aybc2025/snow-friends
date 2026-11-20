import { ROUNDS_PER_SET } from './constants.js';

/**
 * Sets of 5 rounds. Set 1 uses level 1, set 2 level 2, set 3 level 3; after that every round mixes.
 * A parent can pin one level per game.
 */
export function levelFor(roundsDone, pinned, rand = Math.random) {
  if (pinned === 1 || pinned === 2 || pinned === 3) return pinned;
  const set = Math.floor(roundsDone / ROUNDS_PER_SET);
  return set < 3 ? set + 1 : 1 + Math.floor(rand() * 3);
}
