// 町の人: 頼みごとを持つ 18 人と、広場や道端の人たち
import * as THREE from '../../vendor/three.module.min.js';
import { ShapeBag } from '../build/shapeBag.js';
import { VINYL, vinylPart } from '../build/vinylFinish.js';
import { TOWNS } from '../land/quiltCountry.js';
import { nearestRoadPoint } from '../land/seamRoads.js';
import { seeded } from './scatterPlaces.js';

const COATS = ['#22b8b0', '#8a55e8', '#ff5fa8', '#3d6fe0', '#ff8a3d', '#57cf9b'];
function person(bag, coat, hat, skin) {
  bag.can(coat, [0, 0.95, 0], 0.32, 0.62, 1.7).ball(skin, [0, 2.15, 0], 0.48).ball('#3a1f4d', [-0.16, 2.2, 0.44], 0.07).ball('#3a1f4d', [0.16, 2.2, 0.44], 0.07);
  if (hat === 0) bag.can(coat, [0, 2.75, 0], 0.05, 0.5, 0.8); else if (hat === 1) bag.can('#ffcf33', [0, 2.62, 0], 0.36, 0.4, 0.5).can('#ffcf33', [0, 2.42, 0], 0.72, 0.72, 0.08); else bag.ball('#6b3a2a', [0, 2.36, -0.06], [0.52, 0.42, 0.5]);
  for (const s of [-1, 1]) bag.ball(skin, [s * 0.62, 1.25, 0.1], 0.15);
}
export function settleTownsfolk(scene, land, errands, obstacles) {
  const signs = errands.map((e) => {
    const town = TOWNS.find((t) => t.id === e.town), k = errands.filter((o) => o.town === e.town).indexOf(e), a = k * 2.094 + 0.55;
    const s = { x: town.x + Math.sin(a) * 9.5, z: town.z + Math.cos(a) * 9.5, errand: e, taken: false, done: false, phase: k };
    const bag = new ShapeBag(); person(bag, COATS[(k * 2 + town.houses) % 6], k, ['#ffd9b8', '#c98a5e', '#8a5a3c'][(k + town.houses) % 3]);
    s.body = vinylPart(bag, 0.04); s.body.scale.setScalar(1.25); scene.add(s.body); return s;
  });
  const rnd = seeded(404), crowd = [];
  for (const town of TOWNS) for (let i = 0; i < 9; i++) { const a = rnd() * 6.283, r = 7 + rnd() * 24; crowd.push({ x: town.x + Math.sin(a) * r, z: town.z + Math.cos(a) * r }); }
  for (let i = 0; i < 26; i++) { const a = rnd() * 6.283, r = 60 + rnd() * 380, p = nearestRoadPoint(Math.sin(a) * r, Math.cos(a) * r); crowd.push({ x: p.x + 8, z: p.z + 3 }); }
  const kept = crowd.filter((p) => !obstacles.some((o) => Math.hypot(o.x - p.x, o.z - p.z) < o.r + 1) && land.height(p.x, p.z) > 1).map((p, i) => ({ ...p, turn: rnd() * 6.28, phase: i, kind: i % 3 }));
  const kinds = [0, 1, 2].map((k) => {
    const bag = new ShapeBag(true); person(bag, COATS[k * 2], k, ['#ffd9b8', '#c98a5e', '#8a5a3c'][k]);
    const list = kept.filter((p) => p.kind === k), mesh = new THREE.InstancedMesh(bag.geometry(), VINYL, list.length);
    mesh.castShadow = true; mesh.frustumCulled = false; scene.add(mesh); return { list, mesh };
  });
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  return { signs, crowd: kept, update(time, t, cheer = 0) {
    for (const s of signs) { const near = Math.hypot(s.x - t.x, s.z - t.z) < 16; s.body.position.set(s.x, land.surface(s.x, s.z) + (near || cheer ? Math.abs(Math.sin(time * 6 + s.phase)) * 0.35 : 0), s.z); s.body.rotation.y = near ? Math.atan2(t.x - s.x, t.z - s.z) : s.phase * 2.1 + 0.55; }
    for (const { list, mesh } of kinds) { list.forEach((p, i) => { const hop = Math.max(0, Math.sin(time * (cheer ? 8 : 2.2) + p.phase * 1.7)) * (cheer ? 1.4 : 0.25); mesh.setMatrixAt(i, m.compose(new THREE.Vector3(p.x, land.surface(p.x, p.z) + hop, p.z), q.setFromAxisAngle(up, p.turn), new THREE.Vector3(1.2, 1.2, 1.2))); }); mesh.instanceMatrix.needsUpdate = true; }
  } };
}
