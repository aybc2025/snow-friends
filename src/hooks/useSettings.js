import { useSyncExternalStore } from 'react';
import { settingsStore } from '../lib/settingsStore.js';

/** [settings, update(partial)] */
export function useSettings() {
  const s = useSyncExternalStore(settingsStore.subscribe, settingsStore.get);
  return [s, settingsStore.set];
}
