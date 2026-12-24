// 木や花を置いてよい場所を選ぶ（道・町・座布団・水を避ける）。種を固定して毎回同じ並びにする。
import { SEATS, TOWNS, DISTRICTS, PATCHES } from '../land/quiltCountry.js';
import { restHeight, patchAt } from '../land/hillShapes.js';
import { nearestRoadPoint } from '../land/seamRoads.js';

export function seeded(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

export function scatter(count, seed, { road = 9, gap = 0, reach = 545, dry = 3 } = {}) {
  const rnd = seeded(seed), out = [];
  for (let tries = 0; out.length < count && tries < count * 30; tries++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * reach, x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (restHeight(x, z) < dry) continue;
    if (SEATS.some((s) => Math.hypot(s.x - x, s.z - z) < 42) || TOWNS.some((t) => Math.hypot(t.x - x, t.z - z) < 50)) continue;
    if (nearestRoadPoint(x, z).gap < road) continue;
    if (gap && out.some((o) => Math.hypot(o.x - x, o.z - z) < gap)) continue;
    const district = PATCHES[patchAt(x, z).index].district;
    out.push({ x, z, y: restHeight(x, z), district, id: DISTRICTS[district].id, turn: rnd() * 6.28, size: 0.75 + rnd() * 0.6 });
  }
  return out;
}
