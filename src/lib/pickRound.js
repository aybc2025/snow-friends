import { WORDS, NAME_PIC, MAX_NAME_IN_GAME } from '../data/words.js';
import { MEMORY_ITEMS } from '../data/memoryItems.js';
import { IDENTICAL_POOL, CATEGORIES, COLOR_CIRCLES, SHAPE_PAIRS, SIZE_POOL, item } from '../data/oddSets.js';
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

/** Four items, exactly one different. Returns { items, oddIndex, kind }. */
export function buildOdd(level, rand = Math.random) {
  let majority; let odd; let kind;
  if (level === 1) {
    kind = 'identical';
    const [a, b] = shuffle(IDENTICAL_POOL, rand);
    majority = identical(a, 3); odd = item(b);
  } else if (level === 2) {
    kind = 'category';
    const names = shuffle(Object.keys(CATEGORIES), rand);
    const [cat, other] = names;
    majority = shuffle(CATEGORIES[cat], rand).slice(0, 3).map((id) => item(id));
    odd = item(pick(CATEGORIES[other], rand));
  } else {
    const r = rand();
    if (r < 0.34) {
      kind = 'colour';
      const [a, b] = shuffle(COLOR_CIRCLES, rand); majority = identical(a, 3); odd = item(b);
    } else if (r < 0.67) {
      kind = 'shape';
      const [round, square] = pick(SHAPE_PAIRS, rand); majority = identical(round, 3); odd = item(square);
    } else {
      kind = 'size';
      const id = pick(SIZE_POOL, rand); majority = Array.from({ length: 3 }, () => item(id, 1)); odd = item(id, 0.55);
    }
  }
  const oddIndex = Math.floor(rand() * 4);
  const items = majority.slice(); items.splice(oddIndex, 0, odd);
  return { items: items.map((it, i) => ({ ...it, key: `o${i}` })), oddIndex, kind };
}
