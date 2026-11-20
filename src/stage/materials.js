import {
  MeshStandardMaterial, MeshPhysicalMaterial, Color, CanvasTexture, RepeatWrapping,
  LinearFilter, SRGBColorSpace,
} from 'three';
import { C } from './tokens.js';

// Soft procedural noise used as a bump map on snow (no image assets).
function noiseTexture(size = 256, repeat = 4) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d');
  const img = g.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const v = 120 + Math.random() * 90;
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  g.filter = 'blur(1.4px)'; g.drawImage(c, 0, 0);
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(repeat, repeat);
  t.minFilter = LinearFilter; t.colorSpace = SRGBColorSpace;
  return t;
}

const mix = (a, b, t) => new Color(a).lerp(new Color(b), t);

export function createMaterials(tier = 'high') {
  const std = (color, roughness = 0.75, extra = {}) =>
    new MeshStandardMaterial({ color, roughness, metalness: 0, ...extra });
  const bump = noiseTexture(256, 3);

  const ice = tier === 'high'
    ? new MeshPhysicalMaterial({
        color: 0xeaf7ff, roughness: 0.06, metalness: 0, transmission: 1,
        thickness: 22, ior: 1.31, attenuationColor: new Color(0x8fd3ff), attenuationDistance: 90,
        clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.5,
      })
    : new MeshStandardMaterial({
        color: 0xcfeaff, roughness: 0.14, metalness: 0.1, transparent: true, opacity: 0.88,
        envMapIntensity: 1.5,
      });

  return {
    tier,
    ice,
    snow: std(mix(C.snow, C.snowEdge, 0.12), 0.92, { bumpMap: bump, bumpScale: 0.6 }),
    snowGround: std(mix(C.snow, C.snowEdge, 0.28), 0.95, { bumpMap: noiseTexture(256, 10), bumpScale: 1.1 }),
    skinA: new MeshPhysicalMaterial({ color: C.skinA, roughness: 0.55, sheen: 1, sheenColor: new Color(0xffd9c8), sheenRoughness: 0.5 }),
    skinB: new MeshPhysicalMaterial({ color: C.skinB, roughness: 0.5, sheen: 1, sheenColor: new Color(0xd69a74), sheenRoughness: 0.5 }),
    hairSilver: new MeshPhysicalMaterial({ color: mix(C.snowEdge, C.lilac, 0.25), roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.35 }),
    hairDark: new MeshPhysicalMaterial({ color: C.hairDark, roughness: 0.4, clearcoat: 0.4, clearcoatRoughness: 0.4 }),
    coatLilac: new MeshPhysicalMaterial({ color: C.lilacEdge, roughness: 0.7, sheen: 0.7, sheenColor: new Color(C.lilac), sheenRoughness: 0.6 }),
    coatCoral: std(C.coral, 0.7),
    fur: std(C.snow, 1.0, { bumpMap: noiseTexture(128, 6), bumpScale: 1.4 }),
    saffron: std(C.saffron, 0.45, { metalness: 0.15 }),
    coral: std(C.coral, 0.6),
    mint: std(C.mint, 0.6),
    lilac: std(C.lilac, 0.6),
    ink: std(0x1b1d33, 0.35),
    white: std(0xffffff, 0.3),
    eye: std(0x20244f, 0.15),
    cheek: new MeshStandardMaterial({ color: 0xff8f9c, roughness: 1, transparent: true, opacity: 0.45, depthWrite: false }),
    mouth: std(0xb23a55, 0.5),
    boot: std(C.dusk700, 0.5),
    coal: std(0x15162b, 0.3),
    carrot: std(0xff8a3d, 0.55),
    wood: std(0x6b4a33, 0.9),
    hat: std(0x1d1f3b, 0.4),
    penguin: new MeshPhysicalMaterial({ color: 0x1e2352, roughness: 0.45, clearcoat: 0.3, clearcoatRoughness: 0.4 }),
    penguinBelly: std(0xf4f6ff, 0.6),
    beak: std(0xffa23d, 0.45),
    foot: std(0xff9333, 0.5),
    hillFar: std(mix(C.dusk700, C.snowEdge, 0.32), 1),
    hillMid: std(mix(C.dusk700, C.snowEdge, 0.52), 1),
    treeDark: std(mix(C.dusk800, C.mintEdge, 0.22), 0.9),
  };
}

export function disposeMaterials(m) {
  for (const v of Object.values(m)) {
    if (v && v.isMaterial) {
      for (const k of ['map', 'bumpMap']) if (v[k]) v[k].dispose();
      v.dispose();
    }
  }
}
