import { Group, Mesh, MeshBasicMaterial, Color } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Spring, clamp } from './springs.js';
import { faceTexture, makeShadow } from './tile.js';

/** Ice-framed card with a painted front and an optional back; flips in real 3D. */
export function createFlipCard(mats, { w = 150, h = 176, d = 28, r = 26, front, back = null, frontBg, backBg, faceUp = true } = {}) {
  const outer = new Group(); const pivot = new Group(); outer.add(pivot);
  const frame = new Mesh(new RoundedBoxGeometry(w, h, d, 6, r), mats.ice); frame.receiveShadow = true; pivot.add(frame);
  const plate = (draw, bg, z, flip) => {
    const map = faceTexture(w - 22, h - 22, draw, bg);
    // Unlit and untone-mapped: the picture keeps its real colours (lit plates washed the emoji out).
    const m = new MeshBasicMaterial({ map, toneMapped: false });
    const p = new Mesh(new RoundedBoxGeometry(w - 22, h - 22, 4, 4, Math.max(8, r - 10)), m); p.position.z = z; if (flip) p.rotation.y = Math.PI; pivot.add(p); return m;
  };
  const fm = plate(front, frontBg, d / 2 - 0.5, false);
  if (back) plate(back, backBg, -(d / 2 - 0.5), true);
  const sh = makeShadow(w, h); outer.add(sh);
  const S = { flip: new Spring(faceUp ? 0 : Math.PI, 90, 11), hop: 0, vy: 0, tx: new Spring(0, 120, 12), ty: new Spring(0, 120, 12), glow: new Spring(0, 120, 12), dim: new Spring(0, 140, 14), pop: new Spring(1, 200, 11) };
  const glowC = new Color(0xffd05a);
  return {
    group: outer, pivot, frame, w, h,
    setFaceUp(v) { S.flip.set(v ? 0 : Math.PI); },
    setGlow(v, hex = 0xffd05a) { glowC.setHex(hex); S.glow.set(v ? 1 : 0); },
    setDim(v) { S.dim.set(v ? 1 : 0); },
    hop(v = 420) { if (S.hop <= 0.01) S.vy = v; },
    pop() { S.pop.kick(3); },
    update(dt, t, ptr, cx, cy) {
      if (S.hop > 0 || S.vy > 0) { S.vy -= 2300 * dt; S.hop += S.vy * dt; if (S.hop <= 0) { S.hop = 0; S.vy = 0; S.pop.kick(-4); } }
      if (ptr) { S.ty.set(clamp((ptr.x - cx) / 2400, -0.1, 0.1)); S.tx.set(clamp(-(ptr.y - cy) / 2400, -0.1, 0.1)); }
      const f = S.flip.update(dt), dim = S.dim.update(dt), gl = S.glow.update(dt);
      pivot.rotation.y = f + S.ty.update(dt); pivot.rotation.x = S.tx.update(dt); pivot.rotation.z = dim * 0.05;
      pivot.position.y = S.hop + Math.sin(f) * 0 ; pivot.position.z = Math.sin(f) * 26;
      pivot.scale.setScalar(S.pop.update(dt) * (1 - dim * 0.03));
      fm.color.setScalar(1 - dim * 0.55);
      if (gl > 0.01) fm.color.lerp(glowC, gl * (0.32 + 0.08 * Math.sin(t * 5)));
      sh.position.y = -16 - S.hop; sh.material.opacity = 0.55 - Math.min(0.25, S.hop / 400) - dim * 0.15;
    },
  };
}
