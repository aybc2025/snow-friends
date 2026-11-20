import { Group } from 'three';
import { ell, cap, cyl, cone, torus } from '../rig.js';
import { Spring, clamp } from '../springs.js';
import { Blinker, Hopper, hitBox } from './common.js';

/** Classic snowman with top hat and scarf. ~250 units tall, feet at origin. */
export function createSnowman(mats) {
  const root = new Group(); const body = new Group(); root.add(body);
  const base = ell(62, 57, 62, mats.snow); base.position.y = 55; body.add(base);
  const mid = ell(46, 43, 46, mats.snow); mid.position.y = 130; body.add(mid);
  for (const [y, rr] of [[154, 40], [132, 46], [110, 44]]) {
    const b = ell(5.2, 5.2, 3.6, mats.coal); b.position.set(0, y, Math.sqrt(Math.max(0, 46 * 46 - (y - 130) ** 2 * 1.1)) + 1); body.add(b);
  }
  const head = new Group(); head.position.y = 196; body.add(head);
  head.add(ell(35, 33, 35, mats.snow));
  const eyes = [];
  for (const s of [-1, 1]) {
    const e = ell(4.8, 6.2, 3.2, mats.coal); e.position.set(s * 12.5, 7, 31.5); head.add(e); eyes.push(e);
    const g = ell(1.4, 1.4, 0.6, mats.white); g.position.set(s * 12.5 + 1.2, 9.5, 34); head.add(g);
  }
  const nose = cone(5.8, 32, mats.carrot, 20); nose.rotation.x = Math.PI / 2 - 0.12; nose.position.set(0, -1.5, 46); head.add(nose);
  for (let i = 0; i < 7; i++) {
    const a = -0.95 + i * (1.9 / 6);
    const d = ell(2.8, 2.8, 1.8, mats.coal);
    d.position.set(Math.sin(a) * 14.5, -11 + (1 - Math.cos(a)) * 10, 29.5 - Math.abs(a) * 3.2); head.add(d);
  }
  const cheeks = [-1, 1].map((s) => { const c = ell(6, 4, 1.4, mats.cheek); c.position.set(s * 21, -3, 26); c.rotation.y = s * 0.7; head.add(c); return c; });
  // top hat
  const hat = new Group(); hat.position.set(0, 29, 0); hat.rotation.z = 0.1; head.add(hat);
  const brim = cyl(36, 36, 5, mats.hat, 40); brim.position.y = -2; hat.add(brim);
  const crown = cyl(21, 23, 34, mats.hat, 40); crown.position.y = 16; hat.add(crown);
  const band = cyl(23.4, 23.4, 8, mats.coral, 40); band.position.y = 5; hat.add(band);
  // scarf
  const scarf1 = torus(35, 8.5, mats.coral); scarf1.position.y = 168; body.add(scarf1);
  const scarf2 = torus(36, 3.2, mats.saffron); scarf2.position.y = 171; body.add(scarf2);
  const tailA = new Group(); tailA.position.set(24, 164, 34); body.add(tailA);
  const ta = ell(10, 22, 3.6, mats.coral); ta.position.y = -20; tailA.add(ta);
  const tailB = new Group(); tailB.position.y = -38; tailA.add(tailB);
  const tb = ell(10, 20, 3.4, mats.coral); tb.position.y = -16; tailB.add(tb);
  const st = ell(10, 3, 3.5, mats.saffron); st.position.y = -12; tailB.add(st);
  // stick arms
  const arms = [];
  for (const s of [-1, 1]) {
    const g = new Group(); g.position.set(s * 40, 134, 0); body.add(g);
    const stick = cyl(2.8, 3.6, 78, mats.wood, 10); stick.position.y = 39; g.add(stick);
    for (const [y, a, l] of [[46, 0.7, 24], [62, -0.6, 18]]) {
      const tw = cyl(1.6, 2.2, l, mats.wood, 8); tw.position.set(0, y, 0); tw.rotation.z = a; tw.position.x = Math.sin(-a) * l * 0.5; tw.position.y = y + Math.cos(a) * l * 0.5; g.add(tw);
    }
    arms.push({ g, side: s, z: new Spring(s > 0 ? -1.15 : 1.15, 110, 10) });
  }
  const S = { yaw: new Spring(0, 70, 12), pitch: new Spring(0, 70, 12), sway: new Spring(0, 60, 6), hat: new Spring(0, 140, 7), tA: new Spring(0, 90, 6), tB: new Spring(0, 120, 8), tilt: new Spring(0, 80, 10) };
  const blink = new Blinker(); const hopper = new Hopper(); let anim = null;
  const hit = hitBox(150, 260, 120, 130); root.add(hit);

  function trigger(name) {
    if (name === 'cheer') anim = { name, t: 0, dur: 1.6, hopped: 0 };
    else if (name === 'wave') anim = { name, t: 0, dur: 1.8 };
    else if (name === 'tilt') anim = { name, t: 0, dur: 1.1 };
    else if (name === 'nod') S.hat.kick(5);
  }
  function update(dt, t, ptr) {
    const br = Math.sin(t * 1.5);
    head.position.y = 196 + br * 1.2;
    const hx = root.position.x, hy = root.position.y + 205 * root.scale.y;
    if (ptr) { S.yaw.set(clamp(Math.atan2(ptr.x - hx, 650), -0.5, 0.5)); S.pitch.set(-clamp(Math.atan2(ptr.y - hy, 800), -0.22, 0.28)); }
    let aR = -1.15, aL = 1.15, tiltT = 0;
    if (anim) {
      anim.t += dt;
      if (anim.name === 'cheer') { aR = -0.35; aL = 0.35; if (anim.hopped === 0 || (anim.hopped === 1 && anim.t > 0.6)) { hopper.hop(520); S.hat.kick(-8); anim.hopped++; } }
      else if (anim.name === 'wave') { aR = -0.3 + Math.sin(anim.t * 9) * 0.25; }
      else if (anim.name === 'tilt') tiltT = 0.12;
      if (anim.t / anim.dur >= 1) anim = null;
    }
    arms[1].z.set(aR); arms[0].z.set(aL);
    arms[0].g.rotation.z = arms[0].z.update(dt) + Math.sin(t * 1.2) * 0.03; arms[1].g.rotation.z = arms[1].z.update(dt) - Math.sin(t * 1.2 + 1) * 0.03;
    head.rotation.y = S.yaw.update(dt); head.rotation.x = S.pitch.update(dt);
    S.tilt.set(tiltT); head.rotation.z = S.tilt.update(dt);
    const o = blink.update(dt); for (const e of eyes) e.scale.y = 6.2 * o;
    const hs = hopper.update(dt); root.position.y = (root.userData.baseY || 0) + hopper.y; body.scale.set(hs.sxz, hs.sy, hs.sxz);
    body.rotation.z = Math.sin(t * 1.05) * 0.018;
    S.hat.set(-head.rotation.z * 0.8 - hopper.vy * 0.0004 + Math.sin(t * 1.4) * 0.02); hat.rotation.z = 0.1 + S.hat.update(dt);
    S.tA.set(-body.rotation.z * 3 - hopper.vy * 0.0009 + Math.sin(t * 1.9) * 0.05); tailA.rotation.z = S.tA.update(dt);
    S.tB.set(-S.tA.x * 0.7 + Math.sin(t * 2.4 + 1) * 0.06); tailB.rotation.z = S.tB.update(dt);
  }
  return { group: root, update, trigger, hit, height: 250, name: 'snowman' };
}
