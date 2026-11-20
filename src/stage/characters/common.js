import { Mesh, BoxGeometry, MeshBasicMaterial } from 'three';
import { clamp } from '../springs.js';

export class Blinker {
  constructor() { this.wait = 1 + Math.random() * 3; this.k = 0; }
  /** returns eye openness 0..1 */
  update(dt) {
    this.wait -= dt;
    if (this.wait < 0) { this.k = 0.17; this.wait = 2.2 + Math.random() * 3.6; }
    if (this.k > 0) this.k -= dt;
    return this.k > 0 ? clamp(Math.abs((this.k / 0.17) * 2 - 1), 0.06, 1) : 1;
  }
}

const hitMat = new MeshBasicMaterial({ visible: false });
export function hitBox(w, h, d, y) {
  const m = new Mesh(new BoxGeometry(w, h, d), hitMat);
  m.position.y = y; return m;
}

/** Ballistic hop with landing squash. Used by all actors. */
export class Hopper {
  constructor() { this.y = 0; this.vy = 0; this.squash = 0; this.sv = 0; }
  hop(v) { if (this.y <= 0.01) this.vy = v; }
  update(dt) {
    if (this.y > 0 || this.vy > 0) {
      this.vy -= 1900 * dt; this.y += this.vy * dt;
      if (this.y <= 0) { this.y = 0; if (this.vy < -200) this.sv = -Math.min(0.6, -this.vy / 1800); this.vy = 0; }
    }
    const a = -420 * this.squash - 16 * this.sv; this.sv += a * dt; this.squash += this.sv * dt;
    const stretch = clamp(this.vy / 2600, -0.1, 0.12);
    return { sy: 1 + stretch + this.squash, sxz: 1 - (stretch + this.squash) * 0.55 };
  }
}
