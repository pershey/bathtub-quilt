// 6 つの町: 地区の柄に合わせた家、広場、旗、煙突の煙
import * as THREE from '../../vendor/three.module.min.js';
import { ShapeBag } from '../build/shapeBag.js';
import { VINYL } from '../build/vinylFinish.js';
import { TOWNS, DISTRICTS } from '../land/quiltCountry.js';
import { restHeight } from '../land/hillShapes.js';
import { ROADS } from '../land/seamRoads.js';
import { sinkWithLand, sunkShadow } from '../land/landSinksUnderWeight.js';
import { seeded } from './scatterPlaces.js';

const WALLS = ['#fff6e8', '#ffe3ec', '#e3fbf4', '#fff0c2', '#e9e2ff'];
const ROOFS = { gingham: ['#ff5d4f', '#ff8a3d'], polka: ['#ff4f8b', '#22b8b0'], zigzag: ['#6b47d1', '#ff7a9e'], stripe: ['#1f9e78', '#ff7f4f'], star: ['#ffcf33', '#ff8fd0'], splash: ['#2fa9e8', '#ff6f5e'] };

function house(b, rnd, roofs, kind) {
  const w = 5.4 + rnd() * 2.4, d = 5 + rnd() * 2, h = 4 + rnd() * 3.4, wall = WALLS[Math.floor(rnd() * 5)], roof = roofs[Math.floor(rnd() * 2)];
  if (kind === 0) { b.box(wall, [0, h / 2, 0], [w, h, d]); for (const s of [-1, 1]) b.box(roof, [s * w * 0.27, h + 1.35, 0], [w * 0.74, 0.6, d + 1.4], [0, 0, -s * 0.72]); b.box(wall, [0, h + 0.7, 0], [w * 0.5, 2, d * 0.96], [0, 0, 0]); }
  else if (kind === 1) { b.can(wall, [0, h / 2, 0], w / 2, w / 2, h).add(new THREE.SphereGeometry(w / 2 + 0.6, 18, 8, 0, 6.2832, 0, 1.5708), roof, [0, h, 0]).ball('#fff6e8', [0, h + w / 2 + 0.7, 0], 0.5); }
  else { b.can(wall, [0, h * 0.7, 0], w * 0.38, w * 0.42, h * 1.4).can(roof, [0, h * 1.4 + 2.2, 0], 0.1, w * 0.56, 4.6).ball('#ffcf33', [0, h * 1.4 + 4.6, 0], 0.45); }
  const front = kind === 0 ? d / 2 : w * (kind === 1 ? 0.5 : 0.41);
  b.box('#5a2a55', [0, 1.3, front - 0.02], [1.5, 2.6, 0.3]).ball('#ffcf33', [0.45, 1.3, front + 0.16], 0.12);
  for (const s of [-1, 1]) b.box('#8fe0ff', [s * w * 0.27, h * 0.62, front - (kind ? 0.35 : 0) + 0.02], [1.1, 1.2, 0.3]).box('#ffffff', [s * w * 0.27, h * 0.62 - 0.75, front - (kind ? 0.35 : 0) + 0.12], [1.5, 0.25, 0.4]);
  if (kind === 0) b.box('#ffd9a0', [w * 0.25, h + 2.6, -d * 0.2], [0.8, 2, 0.8]);
}

function market(b, colour) {
  b.box('#d9925a', [0, 1, 0], [4.4, 1.1, 1.8]);
  for (const s of [-1, 1]) b.can('#fff6e8', [s * 2.1, 1.8, 0.8], 0.1, 0.1, 3.6).can('#fff6e8', [s * 2.1, 2, -0.8], 0.1, 0.1, 4);
  for (let i = 0; i < 6; i++) b.box(i % 2 ? '#ffffff' : colour, [-2 + i * 0.8, 3.8, 0], [0.8, 0.16, 2.8], [0.2, 0, 0]);
  for (let i = 0; i < 7; i++) b.ball(['#ff4f6d', '#ffcf33', '#57cf9b'][i % 3], [-1.8 + i * 0.6, 1.8, 0.1 + (i % 2) * 0.4], 0.34);
}

export function buildTowns(scene, weights) {
  const obstacles = [], doors = [];
  for (const town of TOWNS) {
    const rnd = seeded(town.x * 7 + 9001 + town.z), roofs = ROOFS[town.district], accent = DISTRICTS.find((d) => d.id === town.district);
    const bag = new ShapeBag();
    const put = (x, z, turn, scale = 1) => bag.at(x, restHeight(x, z) - 0.4, z, turn, scale);
    const roadGap = (x, z) => Math.min(...ROADS.flatMap((r) => r.points.map(([px, pz]) => Math.hypot(px - x, pz - z))));
    let placed = 0;
    for (let i = 0; i < 60 && placed < town.houses; i++) {
      const a = i * 2.39996 + 0.4, r = 19 + i * 0.95, x = town.x + Math.sin(a) * r, z = town.z + Math.cos(a) * r;
      if (roadGap(x, z) < 11 || obstacles.some((o) => Math.hypot(o.x - x, o.z - z) < 10.5) || restHeight(x, z) < 4) continue;
      put(x, z, Math.atan2(town.x - x, town.z - z) + (rnd() - 0.5) * 0.4, 1.12);
      house(bag, rnd, roofs, placed % 3);
      obstacles.push({ x, z, r: 4.6 }); doors.push({ x: x - Math.sin(a) * 6, z: z - Math.cos(a) * 6, town });
      placed++;
    }
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + 1, x = town.x + Math.sin(a) * 12, z = town.z + Math.cos(a) * 12; if (roadGap(x, z) > 9) { put(x, z, a + 3.14); market(bag, accent.leaf); obstacles.push({ x, z, r: 2.6 }); } }
    // 町の柱と放射状の旗
    put(town.x, town.z, 0); bag.can('#fff6e8', [0, 6, 0], 0.3, 0.4, 13).ball(accent.leaf, [0, 13, 0], 1).can(accent.a, [0, 0.8, 0], 2.6, 3.2, 1.6);
    obstacles.push({ x: town.x, z: town.z, r: 3.2 });
    for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.283; for (let f = 1; f < 9; f++) { const u = f / 9; bag.can(['#ff4f6d', '#ffcf33', '#22b8b0', '#ffffff'][f % 4], [Math.sin(a) * u * 17, 12.3 - u * 5 - Math.sin(u * 3.14) * 2.2, Math.cos(a) * u * 17], 0.02, 0.75, 1.3, [Math.PI, 0, 0], 3); } }
    for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.283; bag.can('#fff6e8', [Math.sin(a) * 17, 3.6, Math.cos(a) * 17], 0.14, 0.16, 7.6); }
    const mesh = new THREE.Mesh(bag.geometry(), sinkWithLand(VINYL.clone(), weights));
    mesh.castShadow = mesh.receiveShadow = true; mesh.customDepthMaterial = sunkShadow(weights); mesh.frustumCulled = false;
    scene.add(mesh);
  }
  return { obstacles, doors };
}
