import { Group } from 'three';
import { ell, cone, torus, lathe } from '../rig.js';
import { Spring, clamp } from '../springs.js';
import { Blinker, Hopper, hitBox } from './common.js';

/** Small penguin with a knit beanie and scarf. ~165 units tall, feet at origin. */
export function createPenguin(mats) {
  const root = new Group(); const turn = new Group(); root.add(turn);
  const body = new Group(); turn.add(body);
  body.add(lathe([[0, 2], [38, 5], [50, 36], [49, 74], [40, 108], [27, 130], [0, 140]], mats.penguin));
  const belly = ell(31, 52, 22, mats.penguinBelly); belly.position.set(0, 58, 30); body.add(belly);
  const face = new Group(); face.position.y = 0; body.add(face);
  const eyes = [];
  for (const s of [-1, 1]) {
    const eg = new Group(); eg.position.set(s * 16, 122, 0);
    const w = ell(9.5, 10.5, 4, mats.white); w.position.z = 28.5; eg.add(w);
    const p = ell(5.2, 6.4, 2.4, mats.coal); p.position.z = 32; eg.add(p);
    const g = ell(1.9, 1.9, 0.8, mats.white); g.position.set(1.8, 2.5, 34.2); eg.add(g);
    face.add(eg); eyes.push(eg);
    const ch = ell(7, 4.5, 1.4, mats.cheek); ch.position.set(s * 24, 111, 23); ch.rotation.y = s * 0.9; face.add(ch);
  }
  const beak = cone(8.5, 24, mats.beak, 20); beak.rotation.x = Math.PI / 2 + 0.28; beak.scale.set(1.35, 1, 0.75); beak.position.set(0, 111, 38); face.add(beak);
  const beanie = ell(31, 19, 31, mats.coral); beanie.position.set(0, 134, -1); face.add(beanie);
  const brimT = torus(30, 6, mats.coral); brimT.position.set(0, 128, -1); face.add(brimT);
  const pom = ell(9, 9, 9, mats.saffron); pom.position.set(0, 152, -1); face.add(pom);
  const scarf = torus(30, 7.5, mats.lilac); scarf.position.y = 100; body.add(scarf);
  const flips = [];
  for (const s of [-1, 1]) {
    const g = new Group(); g.position.set(s * 49, 88, 0); body.add(g);
    const f = ell(8, 32, 16, mats.penguin); f.position.y = -24; g.add(f);
    flips.push({ g, side: s, z: new Spring(s * 0.3, 120, 9) });
  }
  for (const s of [-1, 1]) { const f = ell(19, 5, 27, mats.foot); f.position.set(s * 18, 4, 20); body.add(f); }
  const S = { yaw: new Spring(0, 60, 11), roll: new Spring(0, 70, 8) };
  const blink = new Blinker(); const hopper = new Hopper(); let anim = null;
  const hit = hitBox(120, 170, 100, 85); root.add(hit);

  function trigger(name) {
    if (name === 'cheer') anim = { name, t: 0, dur: 1.5, hopped: 0 };
    else if (name === 'wave') anim = { name, t: 0, dur: 1.6 };
    else if (name === 'tilt') anim = { name, t: 0, dur: 1.0 };
    else if (name === 'nod') S.roll.kick(3);
  }
  function update(dt, t, ptr) {
    if (ptr) S.yaw.set(clamp(Math.atan2(ptr.x - root.position.x, 600), -0.55, 0.55));
    let flapT = 0.3, rollT = Math.sin(t * 2.2) * 0.03, flapAmp = 0.05;
    if (anim) {
      anim.t += dt;
      if (anim.name === 'cheer') { flapT = 1.7; flapAmp = 0.5; if (anim.hopped === 0 || (anim.hopped === 1 && anim.t > 0.55)) { hopper.hop(480); anim.hopped++; } }
      else if (anim.name === 'wave') { flapT = 1.5; flapAmp = 0.35; }
      else if (anim.name === 'tilt') rollT = 0.14;
      if (anim.t / anim.dur >= 1) anim = null;
    }
    turn.rotation.y = S.yaw.update(dt);
    S.roll.set(rollT); body.rotation.z = S.roll.update(dt);
    for (const f of flips) { f.z.set(f.side * flapT); f.g.rotation.z = f.z.update(dt) + f.side * Math.sin(t * (anim ? 22 : 1.6) + f.side) * flapAmp; }
    const o = blink.update(dt); for (const e of eyes) e.scale.y = o;
    const hs = hopper.update(dt); root.position.y = (root.userData.baseY || 0) + hopper.y; body.scale.set(hs.sxz, hs.sy, hs.sxz);
    face.position.y = Math.sin(t * 1.6) * 0.8;
  }
  return { group: root, update, trigger, hit, height: 165, name: 'penguin' };
}
