// 木・家との当たり。升目に分けて近い物だけ調べる。
const CELL = 24;
export class Bumps {
  constructor(list) { this.cells = new Map(); for (const o of list) { const k = `${Math.floor(o.x / CELL)},${Math.floor(o.z / CELL)}`; if (!this.cells.has(k)) this.cells.set(k, []); this.cells.get(k).push(o); } }
  push(t, reach, soft) {
    const ci = Math.floor(t.x / CELL), cj = Math.floor(t.z / CELL); let hit = 0;
    for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) for (const o of this.cells.get(`${i},${j}`) ?? []) {
      const dx = t.x - o.x, dz = t.z - o.z, d = Math.hypot(dx, dz) || 0.01, room = o.r + reach;
      if (d >= room || t.y - t.groundY > 9) continue;
      const nx = dx / d, nz = dz / d, into = t.vx * nx + t.vz * nz; t.x = o.x + nx * room; t.z = o.z + nz * room;
      if (into < 0) { t.vx -= nx * into * (1 + soft); t.vz -= nz * into * (1 + soft); hit = Math.max(hit, -into); }
    }
    return hit;
  }
}
