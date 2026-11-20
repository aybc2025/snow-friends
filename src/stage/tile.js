import { Group, Mesh, MeshStandardMaterial, MeshBasicMaterial, CanvasTexture, SRGBColorSpace, PlaneGeometry, Color } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Spring, clamp } from './springs.js';
import { drawEmoji } from './draw.js';

const FONT = '"Andika","Century Gothic","Trebuchet MS",Arial,sans-serif';

function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
export function faceTexture(w, h, draw, bg = ['#ffffff', '#e6ecfb']) {
  const s = 2; const c = document.createElement('canvas'); c.width = w * s; c.height = h * s;
  const g = c.getContext('2d'); g.scale(s, s);
  const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, bg[0]); grd.addColorStop(1, bg[1]);
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  draw(g, w, h);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}
function shadowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.filter = 'blur(10px)'; g.fillStyle = 'rgba(8,10,40,0.85)'; roundRect(g, 24, 24, 80, 80, 22); g.fill();
  return new CanvasTexture(c);
}
let shadowTex = null;

export function makeShadow(w, h) {
  shadowTex = shadowTex || shadowTexture();
  const m = new Mesh(new PlaneGeometry(w * 1.5, h * 1.45), new MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.55 }));
  m.position.set(10, -16, -22); return m;
}

/** Ice-framed letter tile. Outer group is placed on the UI plane; pivot gets hop/tilt. */
export function createIceTile(mats, letter, { w = 96, h = 112, d = 30 } = {}) {
  const outer = new Group(); const pivot = new Group(); outer.add(pivot);
  const frame = new Mesh(new RoundedBoxGeometry(w, h, d, 6, 22), mats.ice); frame.castShadow = false; frame.receiveShadow = true; pivot.add(frame);
  const tex = faceTexture(w - 22, h - 22, (g, tw, th) => {
    g.fillStyle = '#171a40'; g.font = `700 ${Math.round(th * 0.74)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.fillText(letter, tw / 2, th * 0.76);
  });
  const plateMat = new MeshStandardMaterial({ map: tex, roughness: 0.42, emissive: new Color(0x000000), emissiveIntensity: 0.0 });
  const plate = new Mesh(new RoundedBoxGeometry(w - 22, h - 22, 4, 4, 10), plateMat); plate.position.z = d / 2 - 0.5; plate.receiveShadow = true; pivot.add(plate);
  const sh = makeShadow(w, h); outer.add(sh);
  const S = { hop: 0, vy: 0, tx: new Spring(0, 140, 14), ty: new Spring(0, 140, 14), pulse: new Spring(1, 200, 12), lift: new Spring(0, 160, 15) };
  let ok = false, hintOn = false;
  const okC = new Color(0x72e3b5), white = new Color(0xffffff);
  return {
    group: outer, pivot, frame, w, h, letter,
    hop(v = 480) { if (S.hop <= 0.01) S.vy = v; },
    setOk(v) { ok = v; },
    setHint(v) { hintOn = v; },
    setLift(v) { S.lift.set(v); },
    update(dt, t, ptr, cx, cy) {
      if (S.hop > 0 || S.vy > 0) { S.vy -= 2300 * dt; S.hop += S.vy * dt; if (S.hop <= 0) { S.hop = 0; S.vy = 0; S.pulse.kick(-5); } }
      if (ptr) { S.ty.set(clamp((ptr.x - cx) / 1800, -0.16, 0.16)); S.tx.set(clamp(-(ptr.y - cy) / 1800, -0.16, 0.16)); }
      const lift = S.lift.update(dt);
      pivot.rotation.y = S.ty.update(dt); pivot.rotation.x = S.tx.update(dt);
      pivot.position.y = S.hop + lift * 14; pivot.position.z = lift * 34;
      if (hintOn) S.pulse.set(1.0 + (0.5 + 0.5 * Math.sin(t * 5)) * 0.06); else S.pulse.set(1);
      pivot.scale.setScalar(S.pulse.update(dt) * (1 + lift * 0.06));
      plateMat.color.copy(ok ? okC : white);
      sh.position.y = -16 - S.hop - lift * 14; sh.position.x = 10 + lift * 10; sh.material.opacity = 0.55 - Math.min(0.25, S.hop / 400 + lift * 0.1);
    },
  };
}

/** Recessed slot (empty target). Hint = glowing saffron rim. */
export function createSlot(mats, { w = 96, h = 112 } = {}) {
  const g = new Group();
  const m = new MeshStandardMaterial({ color: 0x1b1f4f, roughness: 0.3, metalness: 0.15 });
  const slot = new Mesh(new RoundedBoxGeometry(w, h, 8, 4, 22), m); slot.receiveShadow = true; g.add(slot);
  const rimMat = new MeshStandardMaterial({ color: 0x5f69b8, roughness: 0.5, emissive: new Color(0xffd05a), emissiveIntensity: 0 });
  const rim = new Mesh(new RoundedBoxGeometry(w + 10, h + 10, 5, 4, 27), rimMat); rim.position.z = -3; g.add(rim);
  const base = new Color(0x5f69b8), warm = new Color(0xffd05a);
  return {
    group: g, slot,
    setHint(v, t = 0) {
      rimMat.color.copy(v ? warm : base);
      rimMat.emissiveIntensity = v ? 0.55 + 0.35 * Math.sin(t * 5) : 0;
    },
  };
}

/** Big ice-framed picture card (emoji picture). */
export function createPictureCard(mats, emoji, { size = 300, d = 36 } = {}) {
  const outer = new Group(); const pivot = new Group(); outer.add(pivot);
  const frame = new Mesh(new RoundedBoxGeometry(size, size, d, 6, 28), mats.ice); frame.castShadow = false; frame.receiveShadow = true; pivot.add(frame);
  const tex = faceTexture(size - 28, size - 28, drawEmoji(emoji, 0.7));
  const plate = new Mesh(new RoundedBoxGeometry(size - 28, size - 28, 4, 4, 14), new MeshBasicMaterial({ map: tex, toneMapped: false }));
  plate.position.z = d / 2 - 0.5; pivot.add(plate);
  const sh = makeShadow(size, size); outer.add(sh);
  const S = { tx: new Spring(0, 80, 12), ty: new Spring(0, 80, 12), pop: new Spring(1, 180, 11) };
  return {
    group: outer, pivot, frame, size,
    pop() { S.pop.kick(3.2); },
    update(dt, t, ptr, cx, cy) {
      if (ptr) { S.ty.set(clamp((ptr.x - cx) / 2200, -0.12, 0.12)); S.tx.set(clamp(-(ptr.y - cy) / 2200, -0.12, 0.12)); }
      pivot.rotation.y = S.ty.update(dt) + Math.sin(t * 0.7) * 0.012; pivot.rotation.x = S.tx.update(dt) + Math.sin(t * 0.9) * 0.01;
      pivot.position.y = Math.sin(t * 1.1) * 3; pivot.scale.setScalar(S.pop.update(dt));
    },
  };
}
