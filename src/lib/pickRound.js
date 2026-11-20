import { WORDS, NAME_PIC, MAX_NAME_IN_GAME } from '../data/words.js';
import { MEMORY_ITEMS } from '../data/memoryItems.js';
import { CATEGORIES, NEAR, WINTER_WEIGHT, COLOR_CIRCLES, SHAPE_PAIRS, SIZE_POOL, item } from '../data/oddSets.js';
import { MEMORY_PAIRS } from '../config/constants.js';
import { shuffle, pick } from './shuffle.js';

const nameLevel = (n) => (n <= 3 ? 1 : n === 4 ? 2 : 3);

/** Next word for a level: the least-seen words first, never the one just played. */
export function pickWord({ level, seen = {}, name = '', last = null, rand = Math.random }) {
  let pool = WORDS.filter((w) => w.level === level);
  const clean = (name || '').toLowerCase().replace(/[^a-z]/g, '');
  if (clean.length >= 2 && clean.length <= MAX_NAME_IN_GAME && nameLevel(clean.length) === level) pool = [...pool, { word: clean, pic: NAME_PIC, level }];
  const fresh = pool.filter((w) => w.word !== last);
  const list = fresh.length ? fresh : pool;
  const min = Math.min(...list.map((w) => seen[w.word] || 0));
  return pick(list.filter((w) => (seen[w.word] || 0) === min), rand);
}

export function buildDeck(level, rand = Math.random) {
  const pairs = MEMORY_PAIRS[level] || 3;
  const chosen = shuffle(MEMORY_ITEMS, rand).slice(0, pairs);
  const cards = chosen.flatMap((it, i) => [0, 1].map((k) => ({ id: `c${i}-${k}`, key: it.id, name: it.id, pic: it.pic })));
  return shuffle(cards, rand);
}

const identical = (id, n) => Array.from({ length: n }, () => item(id));

/**
 * Three different things from one group and one that does not belong (three winter things and a watermelon).
 * Level 1: the outsider comes from a far-away group. Level 2: from a group that is easy to mix up (a summer
 * thing among winter things) six times in ten. Level 3: always one of those. The group is never the same
 * twice in a row (`last`), and winter is the group of three most often.
 */
function categoryRound(level, rand, last) {
  const names = Object.keys(CATEGORIES);
  const bag = names.flatMap((n) => (n === last ? [] : Array(n === 'winter' ? WINTER_WEIGHT : 1).fill(n)));
  const group = pick(bag, rand);
  const near = NEAR[group] || [];
  const far = names.filter((n) => n !== group && !near.includes(n));
  const tricky = near.length > 0 && (level >= 3 || (level === 2 && rand() < 0.6));
  const other = pick(tricky ? near : far, rand);
  const majority = shuffle(CATEGORIES[group], rand).slice(0, 3).map((id) => item(id));
  return { majority, odd: item(pick(CATEGORIES[other], rand)), kind: 'category', group };
}

/** One different colour, shape or size among three identical pictures. */
function attributeRound(rand) {
  const r = rand();
  if (r < 0.34) {
    const [a, b] = shuffle(COLOR_CIRCLES, rand);
    return { majority: identical(a, 3), odd: item(b), kind: 'colour', group: null };
  }
  if (r < 0.67) {
    const [round, square] = pick(SHAPE_PAIRS, rand);
    return { majority: identical(round, 3), odd: item(square), kind: 'shape', group: null };
  }
  const id = pick(SIZE_POOL, rand);
  return { majority: Array.from({ length: 3 }, () => item(id, 1)), odd: item(id, 0.55), kind: 'size', group: null };
}

/** Four items, exactly one different. Returns { items, oddIndex, kind, group }. */
export function buildOdd(level, rand = Math.random, last = null) {
  const { majority, odd, kind, group } = level === 3 && rand() < 0.25 ? attributeRound(rand) : categoryRound(level, rand, last);
  const oddIndex = Math.floor(rand() * 4);
  const items = majority.slice(); items.splice(oddIndex, 0, odd);
  return { items: items.map((it, i) => ({ ...it, key: `o${i}` })), oddIndex, kind, group };
}
