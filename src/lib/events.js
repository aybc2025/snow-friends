// A tiny event channel between the game engines (hooks) and the effects layer.
// Engines write { kind, nonce, ...data }; FxBridge listens. Engines never know effects exist.
const listeners = new Set();
let nonce = 0;

export function emit(kind, data = {}) {
  const evt = { kind, nonce: ++nonce, ...data };
  for (const fn of listeners) fn(evt);
  return evt;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
