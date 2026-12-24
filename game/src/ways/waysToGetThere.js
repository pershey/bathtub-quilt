// 行き方を 3 つ比べる: 道なり / まっすぐ / ランドマークを 1 体動かしてから
import { ROAD_NODES, SEATS } from '../land/quiltCountry.js';
import { nearestNode, linksAt, nearestRoadPoint } from '../land/seamRoads.js';
import { SoftLand } from '../land/softLand.js';
import { OPENS_AT } from '../tasks/stretchedPockets.js';
import { measureWay } from './wayTimes.js';

export function straightLine(ax, az, bx, bz) {
  const n = Math.max(2, Math.ceil(Math.hypot(bx - ax, bz - az) / 14));
  return Array.from({ length: n + 1 }, (_, i) => [ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n]);
}

export function wayByRoad(ax, az, bx, bz, land, parts) {
  const start = nearestRoadPoint(ax, az), goal = nearestNode(bx, bz), best = { [start.road.from]: null, [start.road.to]: null }, open = [];
  const lead = (node) => { const pts = start.road.points; return node === start.road.to ? pts.slice(start.i) : pts.slice(0, start.i + 1).reverse(); };
  for (const node of [start.road.from, start.road.to]) { const points = [[ax, az], ...lead(node)]; open.push({ node, points, cost: measureWay(points, land, parts).seconds }); }
  const done = new Set();
  while (open.length) {
    open.sort((p, q) => p.cost - q.cost);
    const here = open.shift();
    if (done.has(here.node)) continue;
    done.add(here.node);
    if (here.node === goal) return trimEnd([...here.points], bx, bz);
    for (const link of linksAt(here.node)) if (!done.has(link.to)) open.push({ node: link.to, points: [...here.points, ...link.points.slice(1)], cost: here.cost + measureWay(link.points, land, parts).seconds });
  }
  return straightLine(ax, az, bx, bz);
}
// 目的地にいちばん近い所で道を降りる
function trimEnd(points, bx, bz) {
  let cut = points.length - 1, gap = Infinity;
  points.forEach(([x, z], i) => { const g = Math.hypot(x - bx, z - bz); if (g < gap) { gap = g; cut = i; } });
  return [...points.slice(0, cut + 1), ...(gap > 6 ? straightLine(...points[cut], bx, bz).slice(1) : [])];
}

const nearWay = (points, pockets, open) => pockets.filter((p) => !p.taken && points.some(([x, z]) => Math.hypot(p.x - x, p.z - z) < 34) && open(p)).length;

const WORTH_MOVING = 2;
export function compareWays(from, to, land, weights, giants, parts, pockets) {
  const opened = (l) => (p) => l.sag(p.x, p.z) < -OPENS_AT;
  const road = wayByRoad(from.x, from.z, to.x, to.z, land, parts), cut = straightLine(from.x, from.z, to.x, to.z);
  const roadTime = measureWay(road, land, parts), cutTub = measureWay(cut, land, parts), cutFoot = measureWay(cut, land, parts, false);
  const onFoot = cutFoot.seconds < cutTub.seconds, ways = [
    { key: 1, name: 'Follow the tape', how: 'tub, by road', points: road, ...roadTime, wait: 0, finds: nearWay(road, pockets, opened(land)) },
    { key: 2, name: 'Cut straight across', how: onFoot ? 'on foot' : 'tub, no road', onFoot, points: cut, ...(onFoot ? cutFoot : cutTub), wait: 0, finds: nearWay(cut, pockets, opened(land)) },
  ];
  let best = null;
  const trial = weights.copy(), trialLand = new SoftLand(trial), taken = new Set(giants.map((g) => (g.seat ?? g.target?.seat)?.id));
  for (const g of giants) {
    if (!g.met || g.walking) continue;
    for (const seat of SEATS) {
      if (taken.has(seat.id) || Math.hypot(seat.x - to.x, seat.z - to.z) > 330) continue;
      trial.setDent(g.slot, seat.x, seat.z, g.def.dent, g.def.reach);
      const wait = Math.hypot(seat.x - g.x, seat.z - g.z) / g.def.stride;
      for (const points of [cut, road]) {
        // 呼んですぐ走り出し、途中で座り終える。時間は待ちこみの合計
        const m = measureWay(points, land, parts, true, trialLand, wait), cost = m.seconds + (m.wet ? 12 : 0);
        if (wait > m.seconds * 0.75) continue; // 着く頃に座るのでは、動かす意味がない
        if (!best || cost < best.cost) best = { key: 3, name: `Move ${g.def.name}`, how: `to ${seat.name}`, giant: g, seat, points, ...m, wait, cost, finds: nearWay(points, pockets, opened(trialLand)) };
      }
    }
    trial.setDent(g.slot, g.x, g.z, g.def.dent * g.press, g.def.reach);
  }
  // はっきり早く着く時だけ勧める。そうでなければ、動かしても寄り道になる
  if (best && best.seconds < Math.min(...ways.map((w) => w.seconds)) - WORTH_MOVING) ways.push(best);
  for (const w of ways) if (w.wet > 6 && !w.onFoot && !parts.plug) { w.swims = true; w.how = w.key === 3 ? `${w.how}, some swimming` : 'tub, then a swim'; }
  // 同じ秒数なら、手間の少ない方を最速とする
  const swift = Math.min(...ways.map((q) => Math.round(q.seconds))), first = ways.find((q) => Math.round(q.seconds) === swift);
  ways.forEach((w) => { w.quickest = w === first; });
  return ways;
}
export const nodePlace = (id) => ({ x: ROAD_NODES[id][0], z: ROAD_NODES[id][1] });
