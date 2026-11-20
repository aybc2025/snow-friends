// Pure game logic. Run: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { levelFor } from '../src/config/levels.js';
import { pickWord, buildDeck, buildOdd } from '../src/lib/pickRound.js';
import { WORDS } from '../src/data/words.js';
import { cleanName, sanitizeSettings, DEFAULT_SETTINGS } from '../src/lib/settingsStore.js';
import { sanitizeProgress } from '../src/lib/progressStore.js';

test('levels advance every 5 rounds, then mix; a pinned level wins', () => {
  assert.equal(levelFor(0), 1); assert.equal(levelFor(4), 1);
  assert.equal(levelFor(5), 2); assert.equal(levelFor(10), 3);
  for (let i = 0; i < 50; i++) assert.ok([1, 2, 3].includes(levelFor(40)));
  assert.equal(levelFor(0, 3), 3);
});

test('every word is lowercase letters and matches its level length', () => {
  for (const w of WORDS) {
    assert.match(w.word, /^[a-z]+$/);
    const n = w.word.length;
    assert.equal(w.level, n <= 3 ? 1 : n === 4 ? 2 : 3, w.word);
  }
});

test('pickWord: right level, never the last word, least-seen first, child name when it fits', () => {
  for (let i = 0; i < 40; i++) {
    const w = pickWord({ level: 2, last: 'frog' });
    assert.equal(w.level, 2); assert.notEqual(w.word, 'frog');
  }
  const l1 = WORDS.filter((w) => w.level === 1);
  const seen = Object.fromEntries(l1.slice(1).map((w) => [w.word, 3]));
  assert.equal(pickWord({ level: 1, seen }).word, l1[0].word);
  const names = new Set(Array.from({ length: 200 }, () => pickWord({ level: 1, name: 'Mia' }).word));
  assert.ok(names.has('mia'));
  const long = new Set(Array.from({ length: 200 }, () => pickWord({ level: 3, name: 'Alexandria' }).word));
  assert.ok(!long.has('alexandria'), 'names over 8 letters are not used');
});

test('buildDeck: pairs per level, each picture exactly twice', () => {
  for (const [level, pairs] of [[1, 3], [2, 4], [3, 6]]) {
    const deck = buildDeck(level);
    assert.equal(deck.length, pairs * 2);
    const counts = {}; for (const c of deck) counts[c.key] = (counts[c.key] || 0) + 1;
    assert.ok(Object.values(counts).every((n) => n === 2));
    assert.equal(new Set(deck.map((c) => c.id)).size, deck.length);
  }
});

test('buildOdd: four items, exactly one is different, at oddIndex', () => {
  for (let i = 0; i < 300; i++) {
    const level = 1 + (i % 3);
    const { items, oddIndex } = buildOdd(level);
    assert.equal(items.length, 4);
    const sig = (it) => `${it.id}@${it.scale}`;
    const odd = sig(items[oddIndex]);
    assert.equal(items.filter((it) => sig(it) === odd).length, 1, `level ${level}`);
    const rest = items.filter((_, k) => k !== oddIndex).map(sig);
    if (level !== 2) assert.equal(new Set(rest).size, 1);
    assert.equal(new Set(items.map((it) => it.key)).size, 4);
  }
});

test('settings and progress survive hostile stored data', () => {
  assert.deepEqual(sanitizeSettings(null), DEFAULT_SETTINGS);
  const s = sanitizeSettings({ childName: '<b>Mia</b>12345678901234', graphics: 'ultra', parentLang: 'fr', pinnedLevel: { spell: 9, odd: 2 }, speech: 'yes' });
  assert.match(s.childName, /^[A-Za-z '’]{0,12}$/); assert.equal(s.graphics, 'auto'); assert.equal(s.parentLang, 'he');
  assert.equal(s.pinnedLevel.spell, null); assert.equal(s.pinnedLevel.odd, 2); assert.equal(s.speech, true);
  assert.equal(cleanName('  Mira2!'), 'Mira');
  const p = sanitizeProgress({ stars: -4, rounds: { spell: 'x', odd: 7.9 }, seen: { apple: 2, 'BAD KEY': 5, bed: -1 } });
  assert.equal(p.stars, 0); assert.equal(p.rounds.spell, 0); assert.equal(p.rounds.odd, 7);
  assert.deepEqual(p.seen, { apple: 2, bed: 0 });
});
