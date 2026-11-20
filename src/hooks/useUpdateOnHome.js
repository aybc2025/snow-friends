import { useEffect } from 'react';

/** Applies a waiting service-worker update only when the child is back on the home screen. */
export function useUpdateOnHome(needRefresh, atHome, applyUpdate) {
  useEffect(() => {
    if (needRefresh && atHome) applyUpdate();
  }, [needRefresh, atHome, applyUpdate]);
}
