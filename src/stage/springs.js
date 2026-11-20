// Critically-tunable spring on a single number. No allocations in update().
export class Spring {
  constructor(value = 0, stiffness = 140, damping = 16) {
    this.x = value; this.target = value; this.v = 0;
    this.k = stiffness; this.c = damping;
  }
  set(target) { this.target = target; return this; }
  kick(velocity) { this.v += velocity; return this; }
  snap(value) { this.x = value; this.target = value; this.v = 0; return this; }
  update(dt) {
    const n = 3, h = dt / n;
    for (let i = 0; i < n; i++) {
      const a = -this.k * (this.x - this.target) - this.c * this.v;
      this.v += a * h;
      this.x += this.v * h;
    }
    return this.x;
  }
}
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
