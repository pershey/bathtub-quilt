// 右上の小さい地図。自分を中心に、地面の絵を切り出して印を重ねる。
import { LandPicture } from './landPicture.js';
import { stampGiant, stampRound } from './giantStamps.js';
import { WORLD_HALF, SEATS } from '../land/quiltCountry.js';

const SIDE = 214, METRES = 520;
export class CornerMap {
  constructor(host, picture) {
    this.picture = picture;
    this.canvas = Object.assign(document.createElement('canvas'), { width: SIDE * 2, height: SIDE * 2, className: 'corner-map' });
    host.append(this.canvas);
  }
  draw(game) {
    const c = this.canvas.getContext('2d'), t = game.traveller, S = SIDE * 2, k = S / METRES;
    const half = METRES / 2, cx = Math.max(-WORLD_HALF + half, Math.min(WORLD_HALF - half, t.x)), cz = Math.max(-WORLD_HALF + half, Math.min(WORLD_HALF - half, t.z));
    const [u, v] = LandPicture.spot(cx - half, cz - half), src = this.picture.canvas, w = (METRES / (WORLD_HALF * 2)) * src.width;
    c.imageSmoothingQuality = 'high'; c.drawImage(src, u * src.width, v * src.height, w, w, 0, 0, S, S);
    const at = (x, z) => [(x - cx + half) * k, (z - cz + half) * k];
    c.lineCap = c.lineJoin = 'round';
    const line = (points, colour, width, dash = []) => { c.beginPath(); points.forEach(([x, z], i) => { const p = at(x, z); i ? c.lineTo(...p) : c.moveTo(...p); }); c.setLineDash(dash); c.lineWidth = width; c.strokeStyle = colour; c.stroke(); c.setLineDash([]); };
    if (game.chosen.way) { line(game.chosen.way.points, '#ffffff', 11); line(game.chosen.way.points, '#ff2f6d', 6, [12, 10]); }
    for (const s of SEATS) { const [x, y] = at(s.x, s.z); c.beginPath(); c.arc(x, y, 9, 0, 7); c.lineWidth = 3; c.strokeStyle = '#ff5a4d'; c.stroke(); }
    const pinned = (x, z, m) => { const p = at(x, z); return [Math.max(m, Math.min(S - m, p[0])), Math.max(m, Math.min(S - m, p[1]))]; };
    for (const g of game.giants) { const p = pinned(g.x, g.z, 26); stampGiant(c, g.def.id, ...p, 50); }
    for (const b of game.things) if (!b.home) { const p = at(b.x, b.z); if (p[0] > 0 && p[1] > 0 && p[0] < S && p[1] < S) stampRound(c, b.def, ...p, 11); }
    if (game.goal) { const p = pinned(game.goal.x, game.goal.z, 20); c.beginPath(); c.arc(...p, 11 + Math.sin(game.time * 5) * 3, 0, 7); c.lineWidth = 5; c.strokeStyle = '#ff2f6d'; c.stroke(); }
    const [x, y] = at(t.x, t.z);
    c.save(); c.translate(x, y); c.rotate(Math.PI - t.heading); c.beginPath(); c.moveTo(0, -20); c.lineTo(13, 14); c.lineTo(0, 7); c.lineTo(-13, 14); c.closePath(); c.fillStyle = '#ff5a2e'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#ffffff'; c.stroke(); c.lineWidth = 2; c.strokeStyle = '#3a1f4d'; c.stroke(); c.restore();
  }
}
