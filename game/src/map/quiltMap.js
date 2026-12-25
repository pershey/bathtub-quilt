// 大きい地図（M）。本物の国を斜め上から写し、呼ぶ・座らせる・行き先を決める。座る前に沈みを試し見できる。
import * as THREE from '../../vendor/three.module.min.js';
import { SEATS, TOWNS, DISTRICTS } from '../land/quiltCountry.js';
import { compareWays } from '../ways/waysToGetThere.js';
import { stampGiant, stampRound } from './giantStamps.js';
import { drawPanel } from './mapPanel.js';
import { screenScale } from '../hud/screenScale.js';

const LABELS = [['gingham', -190, 470], ['polka', -400, 395], ['zigzag', -430, -62], ['stripe', 155, -492],['star', 380, -420], ['splash', 330, 400]];

export class QuiltMap {
  constructor(game, overlay, panel) {
    Object.assign(this, { game, overlay, panel, open: false, picked: null, hover: null, mouse: [0, 0] });
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 10, 4000);
    this.place();
  }
  place() {
    const wide = innerWidth, tall = innerHeight, high = 1110, w = high * (wide / tall), shift = Math.min(w * 0.17, 330);
    Object.assign(this.camera, { left: -w / 2 + shift, right: w / 2 + shift, top: high / 2, bottom: -high / 2 });
    this.camera.position.set(0, 1500, 1050); this.camera.lookAt(0, 0, 14); this.camera.updateProjectionMatrix(); this.camera.updateMatrixWorld();
  }
  show(giant = null) {
    this.open = true; this.picked = giant; this.hover = null; this.kept = this.game.weights.dents.map((d) => d.clone());
    document.body.classList.add('map-open'); this.refreshWays(); drawPanel(this);
  }
  close() { this.restore(); this.open = false; this.picked = null; document.body.classList.remove('map-open'); this.game.camera.snap(); }
  restore() { this.game.weights.dents.forEach((d, i) => d.copy(this.kept[i])); for (const g of this.game.giants) g.group.position.set(g.x, Math.max(-5, this.game.land.height(g.x, g.z)), g.z); }
  // 座らせたらどう沈むかを、本物の地形で見せる
  preview(seat) {
    this.restore(); this.hover = seat;
    if (this.picked && seat) { const g = this.picked; this.game.weights.setDent(g.slot, seat.x, seat.z, g.def.dent, g.def.reach); g.group.position.set(seat.x, Math.max(-5, this.game.land.height(seat.x, seat.z)), seat.z); }
    this.refreshWays(); drawPanel(this);
  }
  refreshWays() {
    const { game } = this, goal = game.goal;
    const trying = this.picked && this.hover;
    this.ways = goal ? compareWays(game.traveller, goal, game.land, game.weights, trying ? [] : game.giants, game.parts, game.pockets) : [];
    // 試し置きの間は、今の地面での秒数も並べて、動かす値打ちを見せる
    if (trying) for (const w of this.ways) w.was = this.asItLies?.find((o) => o.key === w.key)?.seconds;
    else this.asItLies = this.ways;
  }
  takeWay(number) {
    const way = this.ways[number - 1];
    if (!way) return;
    // 試し置きのまま選んだら、その席へ本当に呼んでから出発する
    if (this.picked && this.hover && way.giant !== this.picked) this.game.horn.call(this.picked, this.hover);
    this.restore(); this.picked = null; this.close(); this.game.takeWay(way);
  }
  toScreen(x, z, up = 0) { const v = new THREE.Vector3(x, this.game.land.surface(x, z) + up, z).project(this.camera); return [(v.x + 1) * innerWidth / 2, (1 - v.y) * innerHeight / 2]; }
  nearest(px, py) {
    const near = (x, z, r, up = 0) => { const [sx, sy] = this.toScreen(x, z, up); return Math.hypot(sx - px, sy - py) < r; };
    const giant = this.game.giants.find((g) => near(g.x, g.z, 30, g.def.top * 0.45));
    const seat = SEATS.find((s) => near(s.x, s.z, 26)), thing = this.game.things.find((b) => !b.home && near(b.x, b.z, 18, 5)), town = TOWNS.find((t) => near(t.x, t.z, 26));
    return { giant, seat, thing, town };
  }
  move(px, py) {
    this.mouse = [px, py]; if (!this.picked) return;
    const { seat } = this.nearest(px, py), free = seat && !this.game.seatTaken(seat);
    if ((free ? seat : null) !== this.hover) this.preview(free ? seat : null);
  }
  click(px, py) {
    const hit = this.nearest(px, py), { game } = this;
    if (this.picked && hit.seat && !game.seatTaken(hit.seat)) { const g = this.picked; this.restore(); this.picked = null; this.hover = null; game.horn.call(g, hit.seat); this.close(); return; }
    if (hit.giant) { this.restore(); this.hover = null; if (hit.giant.met && !hit.giant.walking) this.picked = this.picked === hit.giant ? null : hit.giant; else game.setGoal({ x: hit.giant.x, z: hit.giant.z, name: hit.giant.met ? hit.giant.def.name : 'a sleeping landmark' }); }
    else if (hit.thing) game.setGoal({ x: hit.thing.x, z: hit.thing.z, name: hit.thing.def.name });
    else if (hit.town) game.setGoal({ x: hit.town.x, z: hit.town.z, name: hit.town.name });
    else if (hit.seat) game.setGoal({ x: hit.seat.x, z: hit.seat.z, name: hit.seat.name });
    this.refreshWays(); drawPanel(this);
  }
  draw() {
    const c = this.overlay, { game } = this;
    const text = (s, x, y, size, fill = '#3a1f4d', halo = '#ffffff', align = 'center') => { size *= screenScale.k; c.font = `900 ${size}px "Arial Rounded MT Bold","Trebuchet MS",sans-serif`; c.textAlign = align; c.lineJoin = 'round'; c.lineWidth = size * 0.36; c.strokeStyle = halo; c.strokeText(s, x, y); c.fillStyle = fill; c.fillText(s, x, y); };
    const line = (points, colour, width, dash = []) => { c.beginPath(); points.forEach((p, i) => { const q = this.toScreen(p[0] ?? p.x, p[1] ?? p.z, 2); i && !p.jump ? c.lineTo(...q) : c.moveTo(...q); }); c.setLineDash(dash); c.lineCap = 'round'; c.lineWidth = width; c.strokeStyle = colour; c.stroke(); c.setLineDash([]); };
    for (const [id, x, z] of LABELS) text(DISTRICTS.find((d) => d.id === id).name.toUpperCase(), ...this.toScreen(x, z), 17, '#ffffff', '#3a1f4d');
    line(game.travelled.points, '#3a1f4d', 5); line(game.travelled.points, '#ffe27a', 2.6);
    if (this.ways.length) for (const w of this.ways) { const aside = w.key === 3 ? w.points.map(([x, z]) => [x + 9, z + 9]) : w.points; line(aside, '#ffffff', 14); line(aside, ['#ff2f6d', '#1787e0', '#7a35d9'][w.key - 1], 8, w.key === 1 ? [] : w.key === 2 ? [5, 14] : [18, 13]); }
    for (const t of TOWNS) text(t.name, ...this.toScreen(t.x, t.z, -34), 14);
    for (const s of SEATS) { const p = this.toScreen(s.x, s.z), free = !game.seatTaken(s); if (this.picked && free) { c.beginPath(); c.ellipse(...p, 24 + Math.sin(game.clock * 6) * 2, 19, 0, 0, 7); c.lineWidth = 5; c.strokeStyle = s === this.hover ? '#7a35d9' : '#ffffff'; c.stroke(); } if (free) text(s.name, p[0], p[1] + (s.id === 'nightcap' ? -24 : 30), 11.5); }
    for (const b of game.things) if (!b.home) { const p = this.toScreen(b.x, b.z, 6); stampRound(c, b.def, ...p, 9); }
    // 試し置きの相手が歩く道すじ
    if (this.picked && this.hover) { const g = this.picked, s = this.hover, n = 14, way = Array.from({ length: n + 1 }, (_, i) => [g.x + (s.x - g.x) * i / n, g.z + (s.z - g.z) * i / n]); line(way, '#ffffff', 13); line(way, '#7a35d9', 7, [3, 13]); }
    for (const g of game.giants) {
      const seat = this.picked === g && this.hover, on = this.picked === g, k = screenScale.k, r = (on ? 34 : 28) * k, p = this.toScreen(seat ? seat.x : g.x, seat ? seat.z : g.z, 4);
      if (seat) { const q = this.toScreen(g.x, g.z, 4); c.beginPath(); c.arc(...q, 13 * k, 0, 7); c.fillStyle = '#ffffffb0'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#7a35d9'; c.setLineDash([5, 6]); c.stroke(); c.setLineDash([]); }
      c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fillStyle = on ? '#ffe27a' : '#fffaf0'; c.fill(); c.lineWidth = 4 * k; c.strokeStyle = on ? '#7a35d9' : '#3a1f4d'; c.stroke();
      if (!g.met) c.globalAlpha = 0.45; stampGiant(c, g.def.id, p[0], p[1], r * 1.62); c.globalAlpha = 1;
      text(g.met ? `${g.def.name} ${g.def.tons} t` : 'asleep  z z', p[0], p[1] + r + 15 * k, on ? 18 : 14.5, on ? '#7a35d9' : '#3a1f4d');
    }
    if (game.goal) { const p = this.toScreen(game.goal.x, game.goal.z); c.beginPath(); c.arc(...p, 15, 0, 7); c.lineWidth = 6; c.strokeStyle = '#ff2f6d'; c.stroke(); }
    const p = this.toScreen(game.traveller.x, game.traveller.z, 4); c.beginPath(); c.arc(...p, 9, 0, 7); c.fillStyle = '#ff5a2e'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = '#ffffff'; c.stroke(); text('Pim', p[0], p[1] - 15, 15, '#ff5a2e');
    text('N', 44, innerHeight - 74, 20); c.beginPath(); c.moveTo(44, innerHeight - 66); c.lineTo(53, innerHeight - 38); c.lineTo(44, innerHeight - 45); c.lineTo(35, innerHeight - 38); c.closePath(); c.fillStyle = '#ff2f6d'; c.fill();
  }
}
export { stampGiant };
