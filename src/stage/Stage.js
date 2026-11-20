import {
  WebGLRenderer, Scene, PerspectiveCamera, Vector3, Raycaster, Vector2, Plane,
  ACESFilmicToneMapping, PCFShadowMap,
} from 'three';
import { buildEnvironment } from './world.js';

const FOV = 30;

/**
 * One renderer, one camera. `mount(builder)` builds a screen's content and rebuilds it on resize.
 * Units: 1 world unit ≈ 1 CSS px on the "UI plane" (the camera-facing plane through the origin).
 */
export class Stage {
  constructor(canvas, { tier = 'high', onSlow = null } = {}) {
    this.canvas = canvas; this.tier = tier; this.onSlow = onSlow;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = tier === 'high'; this.renderer.shadowMap.type = PCFShadowMap;
    this.renderer.transmissionResolutionScale = 0.5;
    this.scene = new Scene(); this.camera = new PerspectiveCamera(FOV, 1, 10, 9000);
    this.scene.environment = buildEnvironment(this.renderer); this.scene.environmentIntensity = 0.95;
    this.raycaster = new Raycaster(); this._ndc = new Vector2(); this._plane = new Plane(new Vector3(0, 0, 1), 0);
    this._v = new Vector3(); this._f = new Vector3();
    this.ptr = { x: 0, y: 0, moved: false };
    this.content = null; this.builder = null; this.t = 0; this.running = false;
    this.fps = 60; this._frames = 0; this._acc = 0; this._checked = false;
    this._onResize = () => { cancelAnimationFrame(this._rz); this._rz = requestAnimationFrame(() => this.rebuild()); };
    window.addEventListener('resize', this._onResize);
    this._onMove = (e) => { this.pointerWorld(e.clientX, e.clientY, this.ptr); this.ptr.moved = true; };
    window.addEventListener('pointermove', this._onMove);
  }

  size() {
    const W = this.canvas.clientWidth || window.innerWidth, H = this.canvas.clientHeight || window.innerHeight;
    this.pr = Math.min(window.devicePixelRatio || 1, this.tier === 'high' ? 2 : 1.5);
    this.renderer.setPixelRatio(this.pr); this.renderer.setSize(W, H, false);
    this.W = W; this.H = H; this.Dp = H / (2 * Math.tan((FOV * Math.PI) / 360));
    this.camera.aspect = W / H; this.camera.far = this.Dp * 6; this.camera.updateProjectionMatrix();
    this.camera.position.set(0, this.Dp * 0.05, this.Dp); this.camera.lookAt(0, 0, 0); this.camera.updateMatrixWorld(true);
    this.uiDist = this.camera.position.length();
    this.pxToWorld = (2 * this.uiDist * Math.tan((FOV * Math.PI) / 360)) / H;
    this.ptr.x = 0; this.ptr.y = this.H * 0.12;
  }

  mount(builder) { this.builder = builder; this.rebuild(); if (!this.running) { this.running = true; this._last = performance.now(); this._loop(this._last); } }

  rebuild() {
    if (this.content) this.content.dispose();
    this.size();
    this.content = this.builder ? this.builder(this) : null;
  }

  /** Put an object on the camera-facing UI plane at CSS px (cx, cy) from the canvas top-left. */
  placeUI(obj, cx, cy, u = 1) {
    this._ndc.set((cx / this.W) * 2 - 1, -((cy / this.H) * 2 - 1));
    this.raycaster.setFromCamera(this._ndc, this.camera);
    const dir = this.raycaster.ray.direction; this.camera.getWorldDirection(this._f);
    const d = this.uiDist / dir.dot(this._f);
    obj.position.copy(this.camera.position).addScaledVector(dir, d);
    obj.quaternion.copy(this.camera.quaternion); obj.scale.setScalar(this.pxToWorld * u);
    return obj;
  }

  pointerWorld(clientX, clientY, out) {
    const r = this.canvas.getBoundingClientRect();
    this._ndc.set(((clientX - r.left) / r.width) * 2 - 1, -(((clientY - r.top) / r.height) * 2 - 1));
    this.raycaster.setFromCamera(this._ndc, this.camera);
    if (this.raycaster.ray.intersectPlane(this._plane, this._v)) { out.x = this._v.x; out.y = this._v.y; }
    return out;
  }

  pick(clientX, clientY, objects) {
    const r = this.canvas.getBoundingClientRect();
    this._ndc.set(((clientX - r.left) / r.width) * 2 - 1, -(((clientY - r.top) / r.height) * 2 - 1));
    this.raycaster.setFromCamera(this._ndc, this.camera);
    const hits = this.raycaster.intersectObjects(objects, true);
    return hits.length ? hits[0] : null;
  }

  _loop = (now) => {
    if (!this.running) return;
    this._raf = requestAnimationFrame(this._loop);
    const dt = Math.min(0.05, (now - this._last) / 1000); this._last = now; this.t += dt;
    this.fps += (1 / Math.max(dt, 0.001) - this.fps) * 0.05;
    if (!this._checked && ++this._frames > 45) {              // watchdog: sample 150 frames after warm-up
      this._acc += dt;
      if (this._frames > 195) { this._checked = true; if (this._acc / 150 > 1 / 38 && this.onSlow) this.onSlow(1 / (this._acc / 150)); }
    }
    if (this.content) this.content.update(dt, this.t);
    this.renderer.render(this.scene, this.camera);
  };

  /** Deterministic stepping for tests: advance the simulation without rendering. */
  step(dt) { this.t += dt; if (this.content) this.content.update(dt, this.t); }
  renderNow() { this.renderer.render(this.scene, this.camera); }

  dispose() {
    this.running = false; cancelAnimationFrame(this._raf);
    window.removeEventListener('resize', this._onResize); window.removeEventListener('pointermove', this._onMove);
    if (this.content) this.content.dispose();
    this.scene.environment && this.scene.environment.dispose();
    this.renderer.dispose();
  }
}
