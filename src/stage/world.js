import {
  Group, Mesh, Points, BufferGeometry, BufferAttribute, ShaderMaterial, SphereGeometry, PlaneGeometry,
  MeshBasicMaterial, Color, AdditiveBlending, BackSide, Sprite, SpriteMaterial, CanvasTexture,
  DirectionalLight, HemisphereLight, Scene, PMREMGenerator, FogExp2,
} from 'three';
import { C } from './tokens.js';
import { ell, cone, cyl } from './rig.js';

const mixColor = (a, b, t) => new Color(a).lerp(new Color(b), t);

const SKY_VERT = /* glsl */`
varying vec3 vP;
void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const SKY_FRAG = /* glsl */`
varying vec3 vP; uniform vec3 uTop, uMid, uHor;
void main(){
  float h = vP.y;
  vec3 c = mix(uHor, uMid, smoothstep(-0.02, 0.30, h));
  c = mix(c, uTop, smoothstep(0.25, 0.95, h));
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

const AURORA_FRAG = /* glsl */`
varying vec2 vUv; uniform float uTime; uniform vec3 uA, uB;
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(h21(i), h21(i+vec2(1.0,0.0)), f.x), mix(h21(i+vec2(0.0,1.0)), h21(i+vec2(1.0,1.0)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for(int i=0;i<4;i++){ v += a*n2(p); p *= 2.03; a *= 0.5; } return v; }
void main(){
  vec2 uv = vUv;
  float curtain = fbm(vec2(uv.x*2.2 + uTime*0.035, uTime*0.045));
  float baseY = 0.22 + curtain*0.30;
  float vert = smoothstep(baseY, baseY+0.05, uv.y) * (1.0 - smoothstep(baseY+0.04, baseY+0.55, uv.y));
  float streaks = fbm(vec2(uv.x*16.0 + curtain*4.0, uTime*0.07));
  float a = vert * (0.30 + 1.0*streaks);
  float edge = smoothstep(0.0, 0.18, uv.x) * smoothstep(1.0, 0.82, uv.x);
  vec3 col = mix(uA, uB, smoothstep(baseY, baseY+0.55, uv.y));
  gl_FragColor = vec4(col, a * edge * 0.55);
  #include <colorspace_fragment>
}`;

const TWINKLE_VERT = /* glsl */`
attribute float aSeed; uniform float uTime, uPR, uBase; varying float vA;
void main(){
  vA = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * (0.8 + aSeed * 2.4) + aSeed * 60.0));
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (uBase * (0.6 + aSeed)) * uPR;
}`;
const POINT_FRAG = /* glsl */`
varying float vA; uniform vec3 uColor;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.05, d) * vA;
  gl_FragColor = vec4(uColor, a);
  #include <colorspace_fragment>
}`;

const SNOW_VERT = /* glsl */`
attribute vec4 aSeed; uniform float uTime, uW, uH, uPR; varying float vA;
void main(){
  float spd = 26.0 + aSeed.w * 58.0;
  float y = mod(aSeed.y * uH * 1.7 - uTime * spd, uH * 1.7) - uH * 0.85;
  float sway = sin(uTime * (0.4 + aSeed.w) + aSeed.x * 30.0) * (16.0 + aSeed.w * 34.0);
  float x = mod(aSeed.x * uW * 2.3 + uTime * 9.0 + sway + uW * 1.15, uW * 2.3) - uW * 1.15;
  float z = -900.0 + aSeed.z * 1150.0;
  vec4 mv = modelViewMatrix * vec4(x, y, z, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (2.4 + aSeed.w * 5.5) * uPR * (1450.0 / -mv.z);
  vA = 0.5 + 0.5 * aSeed.w;
}`;

function skyMaterial() {
  return new ShaderMaterial({
    side: BackSide, depthWrite: false, fog: false,
    uniforms: {
      uTop: { value: new Color(C.dusk900) },
      uMid: { value: new Color(C.dusk800) },
      uHor: { value: mixColor(C.dusk700, C.lilac, 0.28) },
    },
    vertexShader: SKY_VERT, fragmentShader: SKY_FRAG,
  });
}

function radialSprite(color = '#f7f9ff') {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, color); grd.addColorStop(0.25, color + '88'); grd.addColorStop(1, color + '00');
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

/** Environment map for reflections: dusk sky, moon, aurora glow, warm lantern. */
export function buildEnvironment(renderer) {
  const env = new Scene();
  const sky = new Mesh(new SphereGeometry(50, 32, 16), skyMaterial());
  env.add(sky);
  const lamp = (color, power, r, x, y, z) => {
    const m = new Mesh(new SphereGeometry(r, 16, 12), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }));
    m.position.set(x, y, z); env.add(m);
  };
  lamp(0xdfe9ff, 9, 5, -22, 24, -10);     // moon
  lamp(C.mint, 3.5, 12, 6, 30, -30);      // aurora
  lamp(C.lilac, 2.5, 10, -20, 22, -35);
  lamp(C.saffron, 4, 4, 30, 2, 8);        // warm lantern
  lamp(0xffffff, 2, 8, 0, 8, 40);         // soft front fill
  const pm = new PMREMGenerator(renderer);
  const rt = pm.fromScene(env, 0.03);
  pm.dispose();
  env.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  return rt.texture;
}

export class World {
  constructor(stage, mats) {
    this.stage = stage; this.mats = mats;
    const { scene, W, H, Dp } = stage;
    this.W = W; this.H = H; this.Dp = Dp;
    this.group = new Group(); scene.add(this.group);
    this.k = (z) => (Dp - z) / Dp;                 // world = screen * k(z) for objects at depth z
    this.sways = [];
    const g = this.group, k = this.k;

    scene.fog = new FogExp2(C.dusk800, 0.00028);

    // --- sky, stars, moon, aurora
    const sky = new Mesh(new SphereGeometry(5200, 32, 16), skyMaterial()); sky.renderOrder = -10; g.add(sky);

    const starN = stage.tier === 'high' ? 260 : 140;
    const sp = new Float32Array(starN * 3), ss = new Float32Array(starN);
    for (let i = 0; i < starN; i++) {
      const a = Math.random() * Math.PI, yy = 0.12 + Math.random() * 0.88, r = 4600;
      const rad = Math.sqrt(1 - yy * yy);
      sp[i * 3] = Math.cos(a * 2) * rad * r; sp[i * 3 + 1] = yy * r; sp[i * 3 + 2] = -Math.abs(Math.sin(a * 2)) * rad * r - 400;
      ss[i] = Math.random();
    }
    const sg = new BufferGeometry();
    sg.setAttribute('position', new BufferAttribute(sp, 3)); sg.setAttribute('aSeed', new BufferAttribute(ss, 1));
    this.starMat = new ShaderMaterial({
      transparent: true, depthWrite: false, fog: false,
      uniforms: { uTime: { value: 0 }, uPR: { value: stage.pr }, uBase: { value: 3.2 }, uColor: { value: new Color(0xeaf0ff) } },
      vertexShader: TWINKLE_VERT, fragmentShader: POINT_FRAG,
    });
    g.add(new Points(sg, this.starMat));

    const moonZ = -2900, mk = k(moonZ);
    const moon = new Mesh(new SphereGeometry(34 * mk, 32, 20), new MeshBasicMaterial({ color: 0xf2f6ff, toneMapped: false, fog: false }));
    moon.position.set(-0.30 * W * mk, 0.30 * H * mk, moonZ); g.add(moon);
    const glow = new Sprite(new SpriteMaterial({ map: radialSprite('#cfe0ff'), blending: AdditiveBlending, depthWrite: false, fog: false, transparent: true, opacity: 0.8 }));
    glow.scale.setScalar(520 * mk); glow.position.copy(moon.position); g.add(glow);

    const auZ = -2300, ak = k(auZ);
    this.auroraMat = new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending, side: 2, fog: false,
      uniforms: { uTime: { value: 0 }, uA: { value: new Color(C.mint) }, uB: { value: new Color(C.lilac) } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader: AURORA_FRAG,
    });
    const aurora = new Mesh(new PlaneGeometry(W * 1.9 * ak, H * 0.95 * ak), this.auroraMat);
    aurora.position.set(0.1 * W * ak, 0.34 * H * ak, auZ); g.add(aurora);

    // --- hills (ellipsoids in screen intent, scaled by depth)
    this.hills = [];
    const hill = (z, cx, topY, rx, ry, mat) => {
      const m = ell(rx * k(z), ry * k(z), 260 * k(z), mat, false);
      m.position.set(cx * k(z), (topY - ry) * k(z), z); m.receiveShadow = true; g.add(m);
      const h = { z, cx, topY, rx, ry, topAt: (x) => topY - ry + ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)) };
      this.hills.push(h); return h;
    };
    const far = hill(-1700, 0.18 * W, -0.02 * H, 1.05 * W, 0.46 * H, mats.hillFar);
    const mid = hill(-1000, -0.22 * W, -0.15 * H, 0.95 * W, 0.42 * H, mats.hillMid);
    const near = hill(-380, 0.32 * W, -0.30 * H, 0.85 * W, 0.30 * H, mats.snowGround);
    this.mound = hill(60, 0, -0.40 * H, 1.35 * W, 0.34 * H, mats.snowGround);
    this.mound.mesh = null;

    // --- pine trees along the ridges
    const pine = (h) => {
      const t = new Group();
      const trunk = cyl(h * 0.04, h * 0.05, h * 0.16, mats.wood); trunk.position.y = h * 0.08; t.add(trunk);
      for (let i = 0; i < 3; i++) {
        const r = h * (0.30 - i * 0.07), ch = h * (0.44 - i * 0.04), y = h * (0.16 + i * 0.22);
        const c = cone(r, ch, mats.treeDark, 24); c.position.y = y + ch / 2; t.add(c);
        const cap = cone(r * 0.72, ch * 0.5, mats.snow, 24); cap.position.y = y + ch * 0.78; t.add(cap);
      }
      return t;
    };
    const place = (hl, xs, hMin, hMax, zOff) => {
      for (const fx of xs) {
        const x = fx * W, z = hl.z + zOff, h = (hMin + Math.random() * (hMax - hMin));
        const tr = pine(h * k(z)); tr.position.set(x * k(z), (hl.topAt(x) - 6) * k(z), z);
        tr.userData.seed = Math.random() * 6; g.add(tr); this.sways.push(tr);
      }
    };
    place(mid, [-0.62, -0.5, -0.38, 0.05, 0.16, 0.3, 0.52, 0.68], 90, 150, 20);
    place(near, [0.02, 0.1, 0.44, 0.56, 0.7], 70, 120, 20);

    // --- falling snow (GPU-driven)
    const snowN = stage.tier === 'high' ? 650 : 280;
    const sd = new Float32Array(snowN * 4), sp3 = new Float32Array(snowN * 3);
    for (let i = 0; i < snowN * 4; i++) sd[i] = Math.random();
    const snowGeo = new BufferGeometry();
    snowGeo.setAttribute('position', new BufferAttribute(sp3, 3));
    snowGeo.setAttribute('aSeed', new BufferAttribute(sd, 4));
    snowGeo.boundingSphere = null; this.snowMat = new ShaderMaterial({
      transparent: true, depthWrite: false, fog: false,
      uniforms: { uTime: { value: 0 }, uW: { value: W }, uH: { value: H }, uPR: { value: stage.pr }, uColor: { value: new Color(0xffffff) } },
      vertexShader: SNOW_VERT, fragmentShader: POINT_FRAG.replace('varying float vA; uniform vec3 uColor;', 'varying float vA; uniform vec3 uColor;'),
    });
    const snow = new Points(snowGeo, this.snowMat); snow.frustumCulled = false; snow.renderOrder = 5; g.add(snow);

    // --- ground glitter
    const gn = stage.tier === 'high' ? 140 : 60;
    const gp = new Float32Array(gn * 3), gs = new Float32Array(gn);
    for (let i = 0; i < gn; i++) {
      gp[i * 3] = (Math.random() - 0.5) * W * 1.1; gp[i * 3 + 1] = (-0.50 + Math.random() * 0.13) * H; gp[i * 3 + 2] = 120 + Math.random() * 60; gs[i] = Math.random();
    }
    const gg = new BufferGeometry();
    gg.setAttribute('position', new BufferAttribute(gp, 3)); gg.setAttribute('aSeed', new BufferAttribute(gs, 1));
    this.glitterMat = new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false,
      uniforms: { uTime: { value: 0 }, uPR: { value: stage.pr }, uBase: { value: 6 }, uColor: { value: new Color(0xdff3ff) } },
      vertexShader: TWINKLE_VERT, fragmentShader: POINT_FRAG,
    });
    g.add(new Points(gg, this.glitterMat));

    // --- lights
    const moonLight = new DirectionalLight(0xc4d6ff, 2.3);
    moonLight.position.set(-520, 900, 820);
    moonLight.castShadow = stage.tier === 'high';
    const sm = stage.tier === 'high' ? 2048 : 1024;
    moonLight.shadow.mapSize.set(sm, sm);
    const sc = moonLight.shadow.camera; sc.left = -W * 0.7; sc.right = W * 0.7; sc.top = H * 0.7; sc.bottom = -H * 0.7; sc.near = 50; sc.far = 3200;
    moonLight.shadow.bias = -0.0004; moonLight.shadow.normalBias = 1.2; moonLight.shadow.radius = 4;
    g.add(moonLight);
    const rim = new DirectionalLight(0xffb067, 1.4); rim.position.set(700, 260, -380); g.add(rim);
    g.add(new HemisphereLight(0x93a4ff, 0x2b3074, 0.9));
    this.moonLight = moonLight;
  }

  /** world-space Y of the foreground mound's snow surface at a screen-x (at depth z≈60..120). */
  groundY(screenX) { return this.mound.topAt(screenX) * this.k(60); }

  update(dt, t) {
    this.starMat.uniforms.uTime.value = t;
    this.auroraMat.uniforms.uTime.value = t;
    this.snowMat.uniforms.uTime.value = t;
    this.glitterMat.uniforms.uTime.value = t;
    for (const tr of this.sways) tr.rotation.z = Math.sin(t * 0.45 + tr.userData.seed) * 0.012;
  }

  dispose() {
    this.stage.scene.remove(this.group);
    this.group.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material && o.material.isShaderMaterial) o.material.dispose();
      if (o.material && o.material.map) o.material.map.dispose();
    });
  }
}
