import { Group, Color } from 'three';
import { ell, cap, cyl, cone, torus, lathe, arc } from '../rig.js';
import { Spring, clamp } from '../springs.js';
import { Blinker, Hopper, hitBox } from './common.js';

/**
 * The two sisters share one rig. Mira: silver hair in a bun, lilac coat, ice tiara.
 * Tali: dark curls in two puffs, coral coat, star clips. Procedural, PBR, ~320 units tall. Feet at origin.
 */
function createSister(mats, { skin = 'A', hair = 'silver', coat = 'lilac', style = 'bun', name = 'mira' } = {}) {
  const skinM = skin === 'A' ? mats.skinA : mats.skinB;
  const hairM = hair === 'silver' ? mats.hairSilver : mats.hairDark;
  const coatM = coat === 'lilac' ? mats.coatLilac : mats.coatCoral;
  const puffs = style === 'puffs';
  const root = new Group();
  const body = new Group(); root.add(body);

  // ---- dress / coat
  body.add(lathe([[0, 4], [80, 2], [79, 16], [63, 58], [41, 98], [30, 118], [36, 134], [28, 150], [14, 161], [0, 162]], coatM));
  const hem = torus(79, 8.5, mats.fur); hem.position.y = 10; body.add(hem);
  const belt = torus(32, 4.4, mats.saffron); belt.position.y = 106; body.add(belt);
  const collar = torus(25, 11.5, mats.fur); collar.position.y = 153; body.add(collar);
  for (const s of [-1, 1]) { const b = ell(20, 12, 30, mats.boot); b.position.set(s * 20, 10, 48); body.add(b); }
  const neck = cyl(10, 11, 16, skinM); neck.position.y = 166; body.add(neck);

  // ---- head
  const head = new Group(); head.position.set(0, 220, 4); body.add(head);
  head.add(ell(46, 50, 44, skinM));
  const eyes = [];
  for (const s of [-1, 1]) {
    const eg = new Group(); eg.position.set(s * 17, -3, 0);
    const sclera = ell(11.5, 13.5, 5, mats.white); sclera.position.z = 37.5; eg.add(sclera);
    const iris = ell(7.6, 9.6, 3, mats.eye); iris.position.z = 41.2; eg.add(iris);
    const pupil = ell(3.8, 5.2, 1.6, mats.coal); pupil.position.z = 43.6; eg.add(pupil);
    const glint = ell(2.3, 2.3, 1, mats.white); glint.position.set(2.6, 3.8, 44.6); eg.add(glint);
    const glint2 = ell(1.1, 1.1, 0.6, mats.white); glint2.position.set(-2.6, -3.2, 44.4); eg.add(glint2);
    head.add(eg); eyes.push(eg);
    const brow = cap(1.9, 11, hairM); brow.rotation.z = Math.PI / 2 + s * 0.16; brow.position.set(s * 17, 17.5, 40); brow.scale.z = 0.6; head.add(brow);
    const ear = ell(5.5, 9, 5, skinM); ear.position.set(s * 45.5, -5, -2); head.add(ear);
    const ch = ell(8.5, 6, 1.6, mats.cheek); ch.position.set(s * 27, -12, 34.2); ch.rotation.y = s * 0.62; head.add(ch);
  }
  const nose = ell(4.6, 3.6, 4, skinM); nose.position.set(0, -10, 43.6); head.add(nose);
  const smile = arc(10.5, 1.9, mats.mouth); smile.rotation.z = Math.PI; smile.position.set(0, -15.5, 41.4); head.add(smile);
  const mouthOpen = ell(8.5, 6.5, 2.4, mats.mouth); mouthOpen.position.set(0, -20.5, 40.2); mouthOpen.scale.y = 0.01; head.add(mouthOpen);

  // ---- hair (silver-lilac)
  const hairBack = ell(53, 57, 49, hairM); hairBack.position.set(0, 6, -13); head.add(hairBack);
  const cap1 = ell(48.5, 52, 47, hairM); cap1.position.set(0, 7, -4); cap1.rotation.x = -0.3; cap1.scale.set(48.5, 52, 47); head.add(cap1);
  const bang1 = ell(26, 9, 17, hairM); bang1.position.set(-15, 40, 33); bang1.rotation.z = 0.55; head.add(bang1);
  const bang2 = ell(24, 8.5, 16, hairM); bang2.position.set(16, 41, 33); bang2.rotation.z = -0.5; head.add(bang2);
  if (!puffs) {
    const bun = ell(25, 25, 25, hairM); bun.position.set(0, 66, -18); head.add(bun);
    const tie = torus(21, 4.2, mats.saffron); tie.position.set(0, 51, -15); tie.rotation.x = Math.PI / 2 - 0.35; head.add(tie);
  } else {
    for (const sx of [-1, 1]) {
      const pf = ell(25, 25, 25, hairM); pf.position.set(sx * 43, 52, -10); head.add(pf);
      for (let i = 0; i < 5; i++) { const cl = ell(8, 8, 8, hairM); const a = i * 1.26 + sx; cl.position.set(sx * 43 + Math.cos(a) * 22, 52 + Math.sin(a) * 22, -10 + Math.cos(a * 2) * 6); head.add(cl); }
      const clip = ell(8, 8, 4, mats.saffron); clip.position.set(sx * 30, 40, 18); head.add(clip);
    }
    for (let i = 0; i < 7; i++) { const cl = ell(10, 10, 9, hairM); const a = -0.9 + i * 0.3; cl.position.set(Math.sin(a) * 38, 36 + Math.cos(a) * 12, 30 - Math.abs(a) * 8); head.add(cl); }
  }
  const locks = [];
  for (const s of puffs ? [] : [-1, 1]) {
    const lg = new Group(); lg.position.set(s * 47, 14, 6);
    const c = cap(7.5, 38, hairM); c.position.y = -27; lg.add(c);
    const tip = ell(8, 8, 8, hairM); tip.position.y = -52; lg.add(tip);
    head.add(lg); locks.push({ g: lg, spr: new Spring(0, 70, 7), side: s, ph: s * 1.3 });
  }
  // ice tiara (Mira only)
  const tiara = new Group(); tiara.position.set(0, 47, 24); tiara.rotation.x = -0.45; if (!puffs) head.add(tiara);
  [[-26, 15], [-13, 23], [0, 32], [13, 23], [26, 15]].forEach(([x, h]) => {
    const c = cone(5, h, mats.ice, 6); c.position.set(x, h / 2 - Math.abs(x) * 0.16, 0); c.castShadow = false; tiara.add(c);
  });

  // ---- arms
  const arms = [];
  for (const s of [-1, 1]) {
    const sh = new Group(); sh.position.set(s * 40, 147, 0); body.add(sh);
    const up = cap(10.5, 30, coatM); up.position.y = -25; sh.add(up);
    const el = new Group(); el.position.y = -50; sh.add(el);
    const fore = cap(9.2, 24, coatM); fore.position.y = -21; el.add(fore);
    const cuff = torus(9.8, 4.6, mats.fur); cuff.position.y = -37; el.add(cuff);
    const hand = ell(11, 12, 10, skinM); hand.position.y = -49; el.add(hand);
    arms.push({ sh, el, side: s, z: new Spring(s * 0.16, 120, 11), e: new Spring(0, 140, 12) });
  }

  // ---- animation state
  const S = {
    yaw: new Spring(0, 90, 13), pitch: new Spring(0, 90, 13), roll: new Spring(0, 80, 10),
    mouth: new Spring(0, 160, 16), nod: new Spring(0, 160, 9),
  };
  const blink = new Blinker(); const hopper = new Hopper();
  let anim = null, last = { vy: 0 };
  const hit = hitBox(180, 330, 120, 165); root.add(hit);

  function trigger(name) {
    if (name === 'cheer') { anim = { name, t: 0, dur: 1.7, hopped: 0 }; }
    else if (name === 'wave') anim = { name, t: 0, dur: 1.8 };
    else if (name === 'nod') { S.nod.kick(7); }
    else if (name === 'tilt') anim = { name, t: 0, dur: 1.1 };
  }

  function update(dt, t, ptr) {
    // breathing
    const br = Math.sin(t * 1.7);
    head.position.y = 220 + br * 1.4; collar.position.y = 153 + br * 0.8;
    // look at pointer (head leads, small range)
    const hx = root.position.x, hy = root.position.y + 235 * root.scale.y;
    if (ptr) {
      S.yaw.set(clamp(Math.atan2(ptr.x - hx, 650), -0.5, 0.5));
      S.pitch.set(-clamp(Math.atan2(ptr.y - hy, 800), -0.25, 0.3));
    }
    // animation timeline
    let armR = 0.17, armL = -0.17, foreR = 0.06, mouthT = 0, rollT = 0;
    if (anim) {
      anim.t += dt; const p = anim.t / anim.dur;
      if (anim.name === 'cheer') {
        armR = 2.75 + Math.sin(anim.t * 16) * 0.12; armL = -armR; foreR = 0.2;
        mouthT = 1;
        if (anim.hopped === 0 || (anim.hopped === 1 && anim.t > 0.62)) { hopper.hop(560); anim.hopped++; }
      } else if (anim.name === 'wave') {
        armR = 2.35; foreR = 0.35 + Math.sin(anim.t * 10) * 0.55; mouthT = 0.5;
      } else if (anim.name === 'tilt') { rollT = 0.17; }
      if (p >= 1) anim = null;
    }
    arms[1].z.set(armR); arms[0].z.set(armL); arms[1].e.set(foreR); arms[0].e.set(-0.06);
    S.mouth.set(mouthT); S.roll.set(rollT);
    for (const a of arms) {
      const idle = a.side * Math.sin(t * 1.35 + a.side) * 0.025;
      a.sh.rotation.z = a.z.update(dt) + (anim ? 0 : idle);
      a.el.rotation.z = a.e.update(dt) * (a.side > 0 ? -1 : 1);
    }
    head.rotation.y = S.yaw.update(dt); head.rotation.x = S.pitch.update(dt) + S.nod.update(dt) * 0.1; head.rotation.z = S.roll.update(dt);
    const open = blink.update(dt);
    for (const e of eyes) e.scale.y = open;
    const m = S.mouth.update(dt); mouthOpen.scale.y = Math.max(0.01, m * 1); smile.scale.set(1 + m * 0.25, 1 + m * 0.3, 1);
    // squash & stretch + hop
    const hs = hopper.update(dt); root.position.y = (root.userData.baseY || 0) + hopper.y; body.scale.set(hs.sxz, hs.sy, hs.sxz);
    // secondary motion: side locks lag behind head & hop
    for (const l of locks) {
      l.spr.set(-head.rotation.z * 0.9 - head.rotation.y * l.side * 0.15 + Math.sin(t * 1.5 + l.ph) * 0.03 - hopper.vy * 0.00035 * l.side);
      l.g.rotation.z = l.spr.update(dt);
    }
  }

  return { group: root, update, trigger, hit, height: 330, name };
}

export const createMira = (mats) => createSister(mats);
export const createTali = (mats) => createSister(mats, { skin: 'B', hair: 'dark', coat: 'coral', style: 'puffs', name: 'tali' });
