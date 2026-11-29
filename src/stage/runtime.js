import { Object3D, Vector3 } from 'three';
import { Stage } from './Stage.js';
import { World } from './world.js';
import { createMaterials, disposeMaterials } from './materials.js';
import { createMira, createTali } from './characters/mira.js';
import { createPenguin } from './characters/penguin.js';
import { createSnowman } from './characters/snowman.js';
import { createIceTile, createSlot, createPictureCard } from './tile.js';
import { createFlipCard } from './card.js';
import { drawEmoji, drawFlake, drawGroup, drawPortal, drawText } from './draw.js';
import { Burst } from './burst.js';
import { disposeTree } from './rig.js';
import { actorLayout } from './layout.js';
import { loadAllEmoji } from '../lib/emoji.js';

const ACTORS = [['mira', createMira], ['tali', createTali], ['penguin', createPenguin], ['snowman', createSnowman]];

/**
 * The 3D layer. One Stage (renderer + camera), a persistent mat set, a world with four friends,
 * and "proxies": 3D meshes that mirror the position of real DOM elements. The DOM is the source
 * of truth for layout, input and accessibility; the meshes only decorate it.
 */
export function createRuntime(canvas, { tier = 'high', onSlow = null } = {}) {
  const st = new Stage(canvas, { tier, onSlow });
  const mats = createMaterials(tier);
  const proxies = new Set();
  const dummy = new Object3D();
  const pickables = [];
  const S = { screen: 'home', actors: [], burst: null, world: null, disposed: false };

  const ready = Promise.all([
    loadAllEmoji(),
    document.fonts ? Promise.all([document.fonts.load('700 100px Andika'), document.fonts.load('700 60px Andika')]).catch(() => {}) : null,
  ]).then(() => {});

  // ---------- content: world + friends (rebuilt when the canvas resizes)
  function build(stage) {
    const { W, H } = stage;
    const world = new World(stage, mats); S.world = world;
    const burst = new Burst(300, stage.pr); stage.scene.add(burst.points); S.burst = burst;
    const lay = actorLayout(S.screen, W, H);
    const actors = [];
    pickables.length = 0;
    for (const [key, make] of ACTORS) {
      const a = make(mats); const [fx, fh] = lay[key];
      a.key = key; a.cur = fx; a.tgt = fx; a.hFrac = fh; a.zPos = 85;
      a.group.scale.setScalar((fh * H) / a.height);
      a.hit.userData.actor = a; pickables.push(a.hit);
      stage.scene.add(a.group); actors.push(a);
      placeActor(a, W, world, 1);
    }
    S.actors = actors;
    return {
      update(dt, t) {
        world.update(dt, t);
        const p = stage.ptr;
        for (const a of actors) { placeActor(a, W, world, dt); a.update(dt, t, p); }
        burst.update(dt);
        syncProxies(dt, t);
      },
      dispose() {
        world.dispose(); burst.dispose(); stage.scene.remove(burst.points);
        for (const a of actors) { stage.scene.remove(a.group); disposeTree(a.group); }
        S.actors = [];
      },
    };
  }

  function placeActor(a, W, world, dt) {
    a.cur += (a.tgt - a.cur) * Math.min(1, dt * 4);
    const xc = a.cur * W - W / 2;
    a.group.userData.baseY = world.mound.topAt(xc) * world.k(60) - 5;
    a.group.position.set(xc * world.k(a.zPos), a.group.userData.baseY, a.zPos);
  }

  // ---------- proxies
  function makeItem(spec) {
    switch (spec.kind) {
      case 'tile': return { item: createIceTile(mats, spec.letter), baseW: 96 };
      case 'slot': return { item: createSlot(mats), baseW: 96 };
      case 'picture': return { item: createPictureCard(mats, spec.pic, { size: 300 }), baseW: 300 };
      case 'card': {
        const w = spec.w || 150, h = spec.h || 176;
        const item = createFlipCard(mats, {
          w, h, d: spec.d || 28, r: spec.r || 26,
          front: spec.group ? drawGroup(spec.group) : spec.text ? drawText(spec.text) : drawEmoji(spec.pic, spec.picScale || 0.7),
          back: spec.flipBack ? drawFlake('#b8a4ff') : null,
          frontBg: spec.frontBg, backBg: ['#3d44a0', '#2a2f78'], faceUp: spec.faceUp !== false,
        });
        return { item, baseW: w };
      }
      case 'portal': {
        const w = spec.w || 250, h = spec.h || 320;
        return { item: createFlipCard(mats, { w, h, front: drawPortal(spec.pic, spec.label), frontBg: spec.frontBg }), baseW: w };
      }
      default: throw new Error('unknown proxy kind ' + spec.kind);
    }
  }

  function addProxy(el, spec) {
    const px = { el, spec: { ...spec }, item: null, baseW: 1, dead: false, id: spec.id || null };
    const handle = {
      set(next) { Object.assign(px.spec, next); },
      hop() { if (px.item && px.item.hop) px.item.hop(); },
      pop() { if (px.item && px.item.pop) px.item.pop(); },
      dispose() { px.dead = true; if (px.item) { st.scene.remove(px.item.group); disposeTree(px.item.group); px.item = null; } proxies.delete(px); },
    };
    px.handle = handle;
    ready.then(() => {
      if (px.dead || S.disposed) return;
      const made = makeItem(px.spec); px.item = made.item; px.baseW = made.baseW;
      px.item.group.visible = false; st.scene.add(px.item.group);
    });
    proxies.add(px);
    return handle;
  }

  function syncProxies(dt, t) {
    for (const px of proxies) {
      const it = px.item; if (!it) continue;
      const r = px.el.getBoundingClientRect();
      if (r.width < 2 || px.spec.hidden) { it.group.visible = false; continue; }
      it.group.visible = true;
      st.placeUI(it.group, r.left + r.width / 2, r.top + r.height / 2, r.width / px.baseW);
      it.cx = it.group.position.x; it.cy = it.group.position.y;
      const sp = px.spec;
      if (it.setOk) it.setOk(!!sp.ok);
      if (it.setLift) { it.setLift(sp.lifted ? 1 : 0); it.pivot.rotation.z = sp.lifted ? -0.1 : 0; }
      if (px.spec.kind === 'tile' && it.setHint) it.setHint(!!sp.hint);
      if (px.spec.kind === 'slot') it.setHint(!!sp.hint, t);
      if (px.spec.kind === 'card') {
        if (it.setFaceUp) it.setFaceUp(sp.faceUp !== false);
        it.setGlow(!!sp.glow, sp.glowColor || 0xffd05a); it.setDim(!!sp.dim);
      }
      if (it.update) it.update(dt, t, st.ptr, it.cx, it.cy);
    }
  }

  const findPx = (el) => { for (const px of proxies) if (px.el === el) return px; return null; };
  const hopEl = (el) => { const px = findPx(el); if (px) px.handle.hop(); };
  const popEl = (el) => { const px = findPx(el); if (px) px.handle.pop(); };

  // ---------- reactions and sparkles
  const tmp = new Vector3();
  function sparkle(clientX, clientY, n = 30, opts) {
    if (!S.burst) return;
    st.placeUI(dummy, clientX, clientY, 1); tmp.copy(dummy.position);
    S.burst.emit(tmp.x, tmp.y, tmp.z + 40, n, { size: 34, ...opts });
  }
  const pickActor = (who) => (who && S.actors.find((a) => a.key === who)) || S.actors[(Math.random() * S.actors.length) | 0];
  function react(kind, who) {
    if (who === 'all') S.actors.forEach((a) => a.trigger(kind)); else { const a = pickActor(who); a && a.trigger(kind); }
  }
  function celebrate() {
    react('cheer', 'all');
    sparkle(st.W * 0.5, st.H * 0.28, 70, { speed: 520 });
    sparkle(st.W * 0.25, st.H * 0.4, 36); sparkle(st.W * 0.75, st.H * 0.4, 36);
  }
  function setScreen(name) {
    S.screen = name;
    if (!S.actors.length) return;
    const lay = actorLayout(name, st.W, st.H);
    for (const a of S.actors) { a.tgt = lay[a.key][0]; }
  }

  const onDown = (e) => {
    const hit = st.pick(e.clientX, e.clientY, pickables);
    if (hit && hit.object.userData.actor) { hit.object.userData.actor.trigger(Math.random() < 0.5 ? 'cheer' : 'wave'); sparkle(e.clientX, e.clientY, 30); }
    else { react('wave'); sparkle(e.clientX, e.clientY, 22); }
  };
  canvas.addEventListener('pointerdown', onDown);

  st.mount(build);

  return {
    stage: st, ready, addProxy, hopEl, popEl, sparkle, react, celebrate, setScreen,
    step: (dt) => st.step(dt), renderNow: () => st.renderNow(),
    dispose() {
      S.disposed = true; canvas.removeEventListener('pointerdown', onDown);
      for (const px of [...proxies]) px.handle.dispose();
      st.dispose(); disposeMaterials(mats);
    },
  };
}
