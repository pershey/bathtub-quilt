// 道。節点のあいだをゆるく曲げ、距離つきの折れ線にする。
import { ROAD_NODES, ROAD_LINKS } from './quiltCountry.js';

export const ROADS = ROAD_LINKS.map(([from, to, bend]) => {
  const [ax, az] = ROAD_NODES[from], [bx, bz] = ROAD_NODES[to];
  const len = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / len, nz = (bx - ax) / len;
  const n = Math.max(6, Math.round(len / 7)), points = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, off = Math.sin(t * Math.PI) * bend + Math.sin(t * Math.PI * 2) * bend * 0.45;
    points.push([ax + (bx - ax) * t + nx * off, az + (bz - az) * t + nz * off]);
  }
  return { from, to, points };
});

export function nearestNode(x, z) {
  let best = null, gap = Infinity;
  for (const [id, [nx, nz]] of Object.entries(ROAD_NODES)) {
    const g = Math.hypot(nx - x, nz - z);
    if (g < gap) { gap = g; best = id; }
  }
  return best;
}

export function linksAt(node) {
  return ROADS.filter((r) => r.from === node || r.to === node)
    .map((r) => (r.from === node ? { to: r.to, points: r.points } : { to: r.from, points: [...r.points].reverse() }));
}

// 縫い目の道の上か。4 m のます目に先に塗っておく
const TAPE = 4, taped = new Set();
for (const road of ROADS) {
  for (let i = 1; i < road.points.length; i++) {
    const [ax, az] = road.points[i - 1], [bx, bz] = road.points[i];
    for (let k = 0; k <= 4; k++) {
      const x = ax + ((bx - ax) * k) / 4, z = az + ((bz - az) * k) / 4;
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) taped.add(`${Math.round(x / TAPE) + dx},${Math.round(z / TAPE) + dz}`);
    }
  }
}
export const onTape = (x, z) => taped.has(`${Math.round(x / TAPE)},${Math.round(z / TAPE)}`);

export function nearestRoadPoint(x, z) {
  let best = null, gap = Infinity;
  for (const road of ROADS) for (let i = 0; i < road.points.length; i++) {
    const [px, pz] = road.points[i], g = Math.hypot(px - x, pz - z);
    if (g < gap) { gap = g; best = { road, i, x: px, z: pz, gap: g }; }
  }
  return best;
}
