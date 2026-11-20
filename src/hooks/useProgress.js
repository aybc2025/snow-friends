import { useSyncExternalStore, useCallback } from 'react';
import { progressStore } from '../lib/progressStore.js';

/** Stars and rounds. A round is "done" once; the word (if any) is remembered so words rotate. */
export function useProgress() {
  const progress = useSyncExternalStore(progressStore.subscribe, progressStore.get);
  const roundDone = useCallback((game, word) => {
    progressStore.set((p) => ({
      stars: p.stars + 1,
      rounds: { ...p.rounds, [game]: p.rounds[game] + 1 },
      seen: word ? { ...p.seen, [word]: (p.seen[word] || 0) + 1 } : p.seen,
    }));
  }, []);
  return { progress, roundDone, reset: progressStore.reset };
}
