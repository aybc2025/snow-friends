import { useEffect } from 'react';
import { emit, subscribe } from '../lib/events.js';

/** Engines call emit(); effects call useGameEvents(handler). */
export function useGameEvents(handler) {
  useEffect(() => subscribe(handler), [handler]);
  return emit;
}
export { emit };
