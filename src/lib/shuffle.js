export function shuffle(list, rand = Math.random) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** Shuffle, but never hand back the original order (when the letters allow a different one). */
export function shuffleDifferent(list, rand = Math.random) {
  if (new Set(list).size < 2) return list.slice();
  let a = shuffle(list, rand);
  for (let n = 0; n < 20 && a.every((v, i) => v === list[i]); n++) a = shuffle(list, rand);
  return a;
}

export const pick = (list, rand = Math.random) => list[Math.floor(rand() * list.length)];
