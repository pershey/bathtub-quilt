// ポケット 24: 縫い目が沈みで引っ張られると口が開く。印は出ないので、自分で気づいて寄る。
import * as THREE from '../../vendor/three.module.min.js';
import { ShapeBag } from '../build/shapeBag.js';
import { vinylPart } from '../build/vinylFinish.js';
import { SEATS } from '../land/quiltCountry.js';
import { restHeight } from '../land/hillShapes.js';
import { nearestRoadPoint } from '../land/seamRoads.js';

export const OPENS_AT = 9;
const FINDS = ['a brass thimble', 'one good marble', 'a train ticket to Tuesday', 'a spare moon button', 'half a kite', 'a very small trombone', 'someone\'s left mitten', 'a jam spoon', 'a paper crown', 'the other mitten', 'a tin whistle', 'a gumball, mint', 'a map of this pocket', 'a snail stamp', 'a fork that sings', 'a warm pebble', 'two dice, both six', 'a flag for nowhere', 'a key to a teapot', 'a sherbet comet', 'a feather, pink', 'a needle, blunt', 'a cork the size of a hat', 'the first stitch'];

function spots() {
  const out = [], dry = SEATS.filter((q) => !['button', 'soap', 'rinse'].includes(q.id));
  for (const k of [0, 1, 2]) for (const [i, s] of dry.entries()) {
    if (out.length >= 24) break;
    for (let t = 0; t < 90; t++) {
      const a = i * 1.7 + k * 2.6 + t * 0.7, r = 68 + k * 20 + (t % 6) * 5, x = s.x + Math.sin(a) * r, z = s.z + Math.cos(a) * r;
      if (restHeight(x, z) > 9 && nearestRoadPoint(x, z).gap > 13 && !out.some((o) => Math.hypot(o.x - x, o.z - z) < 40)) { out.push({ x, z }); break; }
    }
  }
  return out;
}

export function sewPockets(scene) {
  return spots().map((p, i) => {
    const flat = new ShapeBag(true), wide = new ShapeBag(true), colour = ['#ff4f6d', '#22b8b0', '#ffcf33', '#8a55e8'][i % 4];
    flat.can(colour, [0, 0.25, 0], 3, 3.1, 0.5).box('#fff6e8', [0, 0.62, -0.6], [5.4, 0.25, 0.5]).ball('#fff6e8', [0, 0.7, 0.9], [0.6, 0.3, 0.6]);
    wide.can('#3a1f4d', [0, 0.5, 0], 2.7, 2.2, 0.9).ring(colour, [0, 1, 0], 2.9, 0.75, [Math.PI / 2, 0, 0]);
    for (let s = 0; s < 14; s++) wide.box('#fff6e8', [Math.sin(s * 0.449) * 3, 1.72, Math.cos(s * 0.449) * 3], [0.22, 0.12, 0.8], [0, s * 0.449, 0]);
    wide.ball('#ffe27a', [0, 1.8, 0], 1).ball('#ffffff', [-0.3, 2.2, 0.6], 0.25);
    for (let s = 0; s < 6; s++) wide.can('#fff3b0', [Math.sin(s * 1.047) * 2, 4 + (s % 2), Math.cos(s * 1.047) * 2], 0.02, 0.16, 2.4, [Math.cos(s * 1.047) * 0.4, 0, -Math.sin(s * 1.047) * 0.4]);
    const pocket = { ...p, i, find: FINDS[i], taken: false, open: false, shut: vinylPart(flat, 0.08), gape: vinylPart(wide, 0.08) };
    scene.add(pocket.shut, pocket.gape);
    return pocket;
  });
}

export function stretchPockets(pockets, land, time) {
  let opened = null;
  for (const p of pockets) {
    const open = !p.taken && land.sag(p.x, p.z) < -OPENS_AT && land.height(p.x, p.z) > 0;
    if (open && !p.open) opened = p;
    p.open = open;
    p.shut.visible = !open; p.gape.visible = open;
    const y = land.surface(p.x, p.z);
    p.shut.position.set(p.x, y, p.z);
    p.gape.position.set(p.x, y + Math.abs(Math.sin(time * 3 + p.i)) * 0.25, p.z); p.gape.scale.setScalar(1 + Math.sin(time * 5 + p.i) * 0.05);
  }
  return opened;
}
