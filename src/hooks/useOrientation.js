import { useEffect, useState } from 'react';

const measure = () => {
  const w = window.innerWidth, h = window.innerHeight, portrait = h > w;
  // One design unit: landscape designs are 1024×768, portrait 820 wide. Tiles, cards and text scale with it.
  const u = portrait ? w / 820 : Math.min(w / 1024, h / 768);
  return { w, h, portrait, u, uw: w / u };
};

/** Tracks the viewport; publishes --u and data-orient on <html> so CSS can lay out both ways. */
export function useOrientation() {
  const [o, setO] = useState(measure);
  useEffect(() => {
    const apply = () => setO(measure());
    window.addEventListener('resize', apply); window.addEventListener('orientationchange', apply);
    return () => { window.removeEventListener('resize', apply); window.removeEventListener('orientationchange', apply); };
  }, []);
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--u', o.u.toFixed(4)); root.dataset.orient = o.portrait ? 'portrait' : 'landscape';
  }, [o]);
  return o;
}
