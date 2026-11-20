import { useEffect, useMemo, useRef, useState } from 'react';
import { StageContext } from '../../hooks/useStage.js';
import { FlatBackdrop } from '../simple/FlatBackdrop.jsx';
import { FlatCharacters } from '../simple/FlatCharacters.jsx';
import css from './stage.module.css';

/**
 * Owns the canvas and the 3D runtime. Three.js is loaded with a dynamic import, so Simple mode
 * (and the first paint) never downloads it. The DOM wears its Simple skin until the 3D layer is ready.
 */
export function StageProvider({ tier, screen, onSlow, onBroken, children }) {
  const canvasRef = useRef(null);
  const [rt, setRt] = useState({ runtime: null, ready: false });
  const cb = useRef({}); cb.current = { onSlow, onBroken };

  useEffect(() => {
    if (tier === 'simple') return undefined;
    let dead = false; let runtime = null; let raf = 0;
    const canvas = canvasRef.current;
    const lost = (e) => { e.preventDefault(); cb.current.onBroken(); };
    canvas.addEventListener('webglcontextlost', lost);
    import('../../stage/runtime.js').then(({ createRuntime }) => {
      if (dead) return;
      try { runtime = createRuntime(canvas, { tier, onSlow: () => cb.current.onSlow() }); } catch (_) { cb.current.onBroken(); return; }
      setRt({ runtime, ready: false });
      runtime.ready.then(() => {
        // Two frames: the meshes are created first, then the DOM skin steps aside.
        raf = requestAnimationFrame(() => { raf = requestAnimationFrame(() => { if (!dead) setRt({ runtime, ready: true }); }); });
      });
    }).catch(() => { if (!dead) cb.current.onBroken(); });
    return () => {
      dead = true; cancelAnimationFrame(raf);
      canvas.removeEventListener('webglcontextlost', lost);
      if (runtime) runtime.dispose();
      setRt({ runtime: null, ready: false });
    };
  }, [tier]);

  useEffect(() => { if (rt.runtime) rt.runtime.setScreen(screen); }, [rt.runtime, screen]);

  const gfx = tier !== 'simple' && rt.runtime && rt.ready ? '3d' : 'simple';
  const value = useMemo(() => ({ runtime: rt.runtime, gfx }), [rt.runtime, gfx]);
  const showFlat = tier === 'simple' || !rt.runtime;

  return (
    <StageContext.Provider value={value}>
      <div className={css.shell} data-gfx={gfx}>
        {showFlat && <FlatBackdrop />}
        {tier !== 'simple' && <canvas key={tier} ref={canvasRef} className={css.canvas} aria-hidden="true" />}
        {showFlat && <FlatCharacters screen={screen} />}
        <div className={css.ui}>{children}</div>
      </div>
    </StageContext.Provider>
  );
}
