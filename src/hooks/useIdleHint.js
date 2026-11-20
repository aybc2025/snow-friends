import { useCallback, useEffect, useRef, useState } from 'react';

/** True after `ms` without a poke(); poke() on every child action. `resetKey` restarts the clock. */
export function useIdleHint(active, ms, resetKey) {
  const [hint, setHint] = useState(false);
  const timer = useRef(0);
  const poke = useCallback(() => {
    clearTimeout(timer.current); setHint(false);
    if (active) timer.current = setTimeout(() => setHint(true), ms);
  }, [active, ms]);
  useEffect(() => { poke(); return () => clearTimeout(timer.current); }, [poke, resetKey]);
  return [hint, poke];
}
