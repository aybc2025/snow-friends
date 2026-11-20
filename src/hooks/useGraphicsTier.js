import { useCallback, useMemo, useState } from 'react';
import { settingsStore } from '../lib/settingsStore.js';

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return false;
    const lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
    return true;
  } catch (_) { return false; }
}

/** ?gfx=simple|low|3d forces a mode (troubleshooting and tests). */
const forced = () => { try { return new URLSearchParams(window.location.search).get('gfx'); } catch (_) { return null; } };

/**
 * Decides high / low / simple.
 *  - no WebGL, reduced motion (on Auto) or a failed context → simple
 *  - Auto starts high; a slow device is stepped down and the result is remembered
 *  - "3D" = always high quality, no automatic step-down
 */
export function useGraphicsTier(settings, reducedMotion) {
  const webgl = useMemo(hasWebGL, []);
  const [broken, setBroken] = useState(false);
  const f = forced();
  let tier;
  if (f === 'simple' || !webgl || broken || settings.graphics === 'simple') tier = 'simple';
  else if (f === 'low') tier = 'low';
  else if (f === '3d' || settings.graphics === '3d') tier = 'high';
  else tier = reducedMotion ? 'simple' : settings.perfTier || 'high';

  const reportSlow = useCallback(() => {
    if (settings.graphics !== 'auto' || f) return;
    settingsStore.set({ perfTier: tier === 'high' ? 'low' : 'simple' });
  }, [settings.graphics, tier, f]);
  const reportBroken = useCallback(() => setBroken(true), []);
  return { tier, reportSlow, reportBroken, webgl };
}
