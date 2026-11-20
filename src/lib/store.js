import { read, write } from './storage.js';

/** A small persisted store that React reads with useSyncExternalStore. */
export function createStore(key, defaults, sanitize) {
  let state = sanitize(read(key, defaults));
  const subs = new Set();
  return {
    get: () => state,
    set(patch) {
      state = sanitize({ ...state, ...(typeof patch === 'function' ? patch(state) : patch) });
      write(key, state); subs.forEach((f) => f());
    },
    reset() { state = sanitize(defaults); write(key, state); subs.forEach((f) => f()); },
    subscribe(f) { subs.add(f); return () => subs.delete(f); },
  };
}
