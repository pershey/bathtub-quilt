// 布の番号・縫い目・道・座布団までの距離を 1 枚の表に焼く。世界と地図が同じ絵になる。
import * as THREE from '../../vendor/three.module.min.js';
import { WORLD_HALF, SEATS, TOWNS } from './quiltCountry.js';
import { patchAt } from './hillShapes.js';
import { ROADS } from './seamRoads.js';

const SIZE = 1024, SPAN = WORLD_HALF * 2, TEXEL = SPAN / SIZE;

export function bakeSeams() {
  const index = new Uint8Array(SIZE * SIZE * 4), dist = new Uint8Array(SIZE * SIZE * 4).fill(255);
  for (let j = 0; j < SIZE; j++) for (let i = 0; i < SIZE; i++) {
    const k = (j * SIZE + i) * 4, p = patchAt(-WORLD_HALF + (i + 0.5) * TEXEL, -WORLD_HALF + (j + 0.5) * TEXEL);
    index[k] = p.index;
    dist[k] = Math.min(255, p.seam * 12);
  }
  for (const road of ROADS) for (let s = 1; s < road.points.length; s++) stampLine(dist, road.points[s - 1], road.points[s], 1, 16);
  for (const seat of SEATS) stampDisc(dist, seat.x, seat.z, 2, 34);
  for (const town of TOWNS) stampDisc(dist, town.x, town.z, 3, 42);
  return { patchMap: texture(index, THREE.NearestFilter), seamMap: texture(dist, THREE.LinearFilter) };
}

function texture(data, filter) {
  const t = new THREE.DataTexture(data, SIZE, SIZE, THREE.RGBAFormat);
  t.minFilter = t.magFilter = filter;
  t.needsUpdate = true;
  return t;
}
const texelOf = (v) => Math.floor((v + WORLD_HALF) / TEXEL);
function stampLine(out, a, b, channel, reach) {
  const lx = b[0] - a[0], lz = b[1] - a[1], l2 = lx * lx + lz * lz;
  forBox(Math.min(a[0], b[0]) - reach, Math.min(a[1], b[1]) - reach, Math.max(a[0], b[0]) + reach, Math.max(a[1], b[1]) + reach, (x, z, k) => {
    const t = Math.min(1, Math.max(0, ((x - a[0]) * lx + (z - a[1]) * lz) / l2));
    const d = Math.hypot(x - a[0] - lx * t, z - a[1] - lz * t);
    out[k + channel] = Math.min(out[k + channel], (d / reach) * 255);
  });
}
function stampDisc(out, cx, cz, channel, reach) {
  forBox(cx - reach, cz - reach, cx + reach, cz + reach, (x, z, k) => {
    out[k + channel] = Math.min(out[k + channel], (Math.hypot(x - cx, z - cz) / reach) * 255);
  });
}
function forBox(x0, z0, x1, z1, visit) {
  for (let j = Math.max(0, texelOf(z0)); j <= Math.min(SIZE - 1, texelOf(z1)); j++)
    for (let i = Math.max(0, texelOf(x0)); i <= Math.min(SIZE - 1, texelOf(x1)); i++)
      visit(-WORLD_HALF + (i + 0.5) * TEXEL, -WORLD_HALF + (j + 0.5) * TEXEL, (j * SIZE + i) * 4);
}
