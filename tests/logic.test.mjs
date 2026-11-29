// Pure game logic. Run: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { levelFor } from '../src/config/levels.js';
import { pickWord, buildDeck, buildOdd, buildCount, buildMore } from '../src/lib/pickRound.js';
import { WORDS } from '../src/data/words.js';
import { CATEGORIES, NEAR } from '../src/data/oddSets.js';
import { PIC } from '../src/data/pictures.js';
import { COUNT_LEVELS, MORE_LEVELS, FRUIT, COUNT_THINGS } from '../src/data/mathItems.js';
import { groupLayout } from '../src/lib/groupLayout.js';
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

test('odd groups: every picture has an image, and belongs to exactly one group', () => {
  const seen = {};
  for (const [g, ids] of Object.entries(CATEGORIES)) {
    assert.ok(ids.length >= 4, `${g} has enough pictures for three plus spares`);
    for (const id of ids) { assert.ok(PIC[id], `${id} has a picture`); assert.equal(seen[id], undefined, `${id} is in two groups`); seen[id] = g; }
  }
  for (const [g, near] of Object.entries(NEAR)) for (const n of near) assert.ok(CATEGORIES[n] && n !== g);
});

test('buildOdd: four items, exactly one does not belong, at oddIndex', () => {
  const groupOf = (id) => Object.keys(CATEGORIES).find((g) => CATEGORIES[g].includes(id));
  for (let i = 0; i < 600; i++) {
    const level = 1 + (i % 3);
    const { items, oddIndex, kind, group } = buildOdd(level);
    assert.equal(items.length, 4);
    assert.equal(new Set(items.map((it) => it.key)).size, 4);
    const rest = items.filter((_, k) => k !== oddIndex);
    if (kind === 'category') {
      assert.equal(new Set(rest.map((it) => it.id)).size, 3, 'three different pictures');
      assert.ok(rest.every((it) => groupOf(it.id) === group), 'all three are from the group');
      assert.notEqual(groupOf(items[oddIndex].id), group, 'the odd one is from another group');
      const other = groupOf(items[oddIndex].id);
      if (level === 1) assert.ok(!(NEAR[group] || []).includes(other), 'level 1 outsiders are far away');
      if (level === 3 && NEAR[group]) assert.ok(NEAR[group].includes(other), 'level 3 outsiders are easy to mix up');
    } else {
      assert.equal(level, 3, 'colour / shape / size rounds only at level 3');
      const sig = (it) => `${it.id}@${it.scale}`;
      assert.equal(items.filter((it) => sig(it) === sig(items[oddIndex])).length, 1);
      assert.equal(new Set(rest.map(sig)).size, 1);
    }
  }
});

test('buildOdd: winter is the group of three most often, and a group never repeats back to back', () => {
  const count = {};
  for (let i = 0; i < 1500; i++) { const { group } = buildOdd(1); count[group] = (count[group] || 0) + 1; }
  const top = Object.entries(count).sort((a, b) => b[1] - a[1])[0][0];
  assert.equal(top, 'winter');
  for (const g of Object.keys(CATEGORIES)) for (let i = 0; i < 60; i++) assert.notEqual(buildOdd(2, Math.random, g).group, g);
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

test('math pictures all exist, and none shows a pair', () => {
  for (const id of [...FRUIT, ...COUNT_THINGS]) assert.ok(PIC[id], id);
  for (const id of ['glove', 'skate', 'ski']) assert.ok(!COUNT_THINGS.includes(id), `${id} is a pair`);
});

test('buildCount: the answer is one of three different numbers, in range, never repeating the last round', () => {
  for (let i = 0; i < 600; i++) {
    const level = 1 + (i % 3); const { min, max, top } = COUNT_LEVELS[level];
    const a = buildCount(level);
    assert.ok(a.n >= min && a.n <= max);
    assert.equal(a.options.length, 3); assert.equal(new Set(a.options).size, 3);
    assert.ok(a.options.every((v) => v >= 1 && v <= top));
    assert.equal(a.options[a.answerIndex], a.n);
    const b = buildCount(level, Math.random, { n: a.n, id: a.thing.id });
    assert.notEqual(b.n, a.n); assert.notEqual(b.thing.id, a.thing.id);
  }
});

test('buildMore: two different fruit, sizes differ by the level, moreIndex points at the bigger group', () => {
  for (let i = 0; i < 600; i++) {
    const level = 1 + (i % 3); const { min, max, diffs } = MORE_LEVELS[level];
    const r = buildMore(level);
    const [a, b] = r.groups;
    assert.notEqual(a.id, b.id);
    for (const g of r.groups) assert.ok(g.n >= min && g.n <= max);
    assert.ok(diffs.includes(Math.abs(a.n - b.n)));
    assert.ok(r.groups[r.moreIndex].n > r.groups[1 - r.moreIndex].n);
  }
  const seen = new Set(Array.from({ length: 100 }, () => buildMore(2).moreIndex)); assert.equal(seen.size, 2, 'the bigger group is on both sides');
});

test('groupLayout: n distinct spots, all inside the box, at most two rows', () => {
  for (let n = 1; n <= 10; n++) {
    const pts = groupLayout(n, 400, 250);
    assert.equal(pts.length, n);
    assert.equal(new Set(pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)).size, n);
    assert.ok(new Set(pts.map((p) => p.y.toFixed(1))).size <= 2);
    for (const p of pts) assert.ok(p.x - p.s / 2 >= 0 && p.x + p.s / 2 <= 400 && p.y - p.s / 2 >= 0 && p.y + p.s / 2 <= 250);
  }
});

test('groupLayout: a smaller group can borrow the size of a bigger one', () => {
  assert.equal(groupLayout(2, 400, 250, 10, 6)[0].s, groupLayout(6, 400, 250)[0].s);
  assert.ok(groupLayout(1, 800, 600)[0].s <= 150);
});

test('progress and settings know the new games', () => {
  assert.equal(sanitizeProgress({ rounds: { count: 3, more: 2 } }).rounds.count, 3);
  assert.equal(sanitizeProgress({}).rounds.more, 0);
  assert.equal(sanitizeSettings({ pinnedLevel: { count: 3 } }).pinnedLevel.count, 3);
});
