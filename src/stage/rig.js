import {
  SphereGeometry, CapsuleGeometry, CylinderGeometry, TorusGeometry, LatheGeometry,
  ConeGeometry, Mesh, Vector2,
} from 'three';

// Shared unit sphere: every ellipsoid in the app is this geometry, scaled.
const unitSphere = new SphereGeometry(1, 40, 28);
const geoms = [];                         // geometries we create, for dispose()

function mesh(geo, mat, shadow = true) {
  const m = new Mesh(geo, mat);
  m.castShadow = shadow; m.receiveShadow = true;
  return m;
}
export function ell(rx, ry, rz, mat, shadow = true) {
  const m = mesh(unitSphere, mat, shadow);
  m.scale.set(rx, ry, rz);
  return m;
}
export function cap(r, len, mat) {
  const g = new CapsuleGeometry(r, len, 8, 18); geoms.push(g);
  return mesh(g, mat);
}
export function cyl(rTop, rBottom, h, mat, seg = 36) {
  const g = new CylinderGeometry(rTop, rBottom, h, seg); geoms.push(g);
  return mesh(g, mat);
}
export function cone(r, h, mat, seg = 32) {
  const g = new ConeGeometry(r, h, seg); geoms.push(g);
  return mesh(g, mat);
}
export function torus(R, tube, mat, flat = true, seg = 56) {
  const g = new TorusGeometry(R, tube, 14, seg); geoms.push(g);
  const m = mesh(g, mat);
  if (flat) m.rotation.x = Math.PI / 2;
  return m;
}
export function lathe(points, mat, seg = 56) {
  const g = new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), seg); geoms.push(g);
  return mesh(g, mat);
}
export function arc(R, tube, mat, angle = Math.PI) {
  const g = new TorusGeometry(R, tube, 10, 28, angle); geoms.push(g);
  return mesh(g, mat, false);
}
export function disposeTree(root) {
  root.traverse((o) => {
    if (o.geometry && o.geometry !== unitSphere) o.geometry.dispose();
  });
}
