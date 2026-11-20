import { Points, BufferGeometry, BufferAttribute, ShaderMaterial, AdditiveBlending, Color } from 'three';

const VERT = /* glsl */`
attribute float aLife; attribute float aSize; attribute vec3 aColor; uniform float uPR; varying float vL; varying vec3 vC;
void main(){
  vL = aLife; vC = aColor;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aSize * uPR * smoothstep(0.0, 0.25, aLife) * (1450.0 / -mv.z);
}`;
const FRAG = /* glsl */`
varying float vL; varying vec3 vC;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float core = smoothstep(0.5, 0.0, length(c));
  float cross = max(smoothstep(0.07, 0.0, abs(c.x)) * smoothstep(0.5, 0.05, abs(c.y)), smoothstep(0.07, 0.0, abs(c.y)) * smoothstep(0.5, 0.05, abs(c.x)));
  float a = (core * 0.55 + cross) * smoothstep(0.0, 0.4, vL);
  gl_FragColor = vec4(vC, a);
  #include <colorspace_fragment>
}`;

/** Pooled sparkle/snow burst. All buffers allocated once; emit() reuses slots. */
export class Burst {
  constructor(max = 260, pr = 1) {
    this.max = max; this.i = 0; this.active = 0;
    this.pos = new Float32Array(max * 3); this.vel = new Float32Array(max * 3);
    this.life = new Float32Array(max); this.maxLife = new Float32Array(max);
    this.size = new Float32Array(max); this.col = new Float32Array(max * 3); this.alpha = new Float32Array(max);
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(this.pos, 3).setUsage(35048));
    g.setAttribute('aLife', new BufferAttribute(this.alpha, 1).setUsage(35048));
    g.setAttribute('aSize', new BufferAttribute(this.size, 1).setUsage(35048));
    g.setAttribute('aColor', new BufferAttribute(this.col, 3));
    this.geo = g;
    this.mat = new ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending, fog: false, uniforms: { uPR: { value: pr } }, vertexShader: VERT, fragmentShader: FRAG });
    this.points = new Points(g, this.mat); this.points.frustumCulled = false; this.points.renderOrder = 20;
    this._c = new Color();
  }
  emit(x, y, z, n, { speed = 420, size = 34, life = 1.5, colors = [0xffffff, 0xffd05a, 0xb8a4ff, 0x72e3b5, 0x9fdcff] } = {}) {
    for (let k = 0; k < n; k++) {
      const i = this.i; this.i = (this.i + 1) % this.max;
      const a = Math.random() * Math.PI * 2, s = speed * (0.35 + Math.random() * 0.75);
      this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z;
      this.vel[i * 3] = Math.cos(a) * s; this.vel[i * 3 + 1] = Math.sin(a) * s * 0.9 + speed * 0.35; this.vel[i * 3 + 2] = (Math.random() - 0.3) * s * 0.4;
      this.maxLife[i] = life * (0.6 + Math.random() * 0.6); this.life[i] = this.maxLife[i];
      this.size[i] = size * (0.5 + Math.random() * 0.9);
      this._c.setHex(colors[(Math.random() * colors.length) | 0]);
      this.col[i * 3] = this._c.r; this.col[i * 3 + 1] = this._c.g; this.col[i * 3 + 2] = this._c.b;
    }
    this.geo.attributes.aColor.needsUpdate = true;
  }
  update(dt) {
    let any = false;
    for (let i = 0; i < this.max; i++) {
      if (this.life[i] <= 0) { this.alpha[i] = 0; continue; }
      any = true; this.life[i] -= dt;
      const d = Math.pow(0.12, dt);
      this.vel[i * 3] *= d; this.vel[i * 3 + 1] = this.vel[i * 3 + 1] * d - 260 * dt; this.vel[i * 3 + 2] *= d;
      this.pos[i * 3] += this.vel[i * 3] * dt; this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt; this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      this.alpha[i] = Math.max(0, this.life[i] / this.maxLife[i]);
    }
    if (any || this.active) {
      this.geo.attributes.position.needsUpdate = true; this.geo.attributes.aLife.needsUpdate = true; this.geo.attributes.aSize.needsUpdate = true;
    }
    this.active = any ? 1 : 0;
  }
  dispose() { this.geo.dispose(); this.mat.dispose(); }
}
