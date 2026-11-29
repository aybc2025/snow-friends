import { useEffect, useRef } from 'react';
import { useStage } from './useStage.js';

/**
 * Mirrors a DOM element with a 3D mesh. `spec` is { kind, ...visuals, ...state }.
 * Creation props (letter, pic, …) rebuild the mesh; state props (ok, hint, faceUp, …) are pushed each render.
 */
export function useProxy(ref, spec) {
  const { runtime } = useStage();
  const handle = useRef(null);
  useEffect(() => {
    if (!runtime || !ref.current) return undefined;
    handle.current = runtime.addProxy(ref.current, spec);
    return () => { if (handle.current) handle.current.dispose(); handle.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runtime, spec.kind, spec.letter, spec.pic, spec.text, spec.sig, spec.label, spec.picScale, spec.w, spec.h]);
  useEffect(() => { if (handle.current) handle.current.set(spec); });
  return handle;
}
