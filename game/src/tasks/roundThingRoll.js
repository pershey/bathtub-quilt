// 丸い物の転がり。地面の低い方へ転がるだけなので、沈みを動かせば行き先が変わる。
import * as THREE from '../../vendor/three.module.min.js';
import { ShapeBag } from '../build/shapeBag.js';
import { vinylPart } from '../build/vinylFinish.js';
import { restHeight } from '../land/hillShapes.js';
import { ROLLS } from './partyThings.js';

export const MIDDLE_CATCH = 84;

export function buildRoundThing(def) {
  const b = new ShapeBag(), r = def.r, spots = (n, visit) => { for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996, k = Math.sqrt(1 - y * y); visit([Math.cos(a) * k * r, y * r, Math.sin(a) * k * r], i); } };
  if (def.id === 'melon') { b.ball('#8fdc5a', [0, 0, 0], r); for (let i = 0; i < 10; i++) b.ring('#2b8f3a', [0, 0, 0], r * 0.985, r * 0.075, [0, (i / 10) * 3.1416, 0]); b.can('#2b8f3a', [0, r * 1.06, 0], 0.3, 0.5, r * 0.3); }
  if (def.id === 'pudding') { b.ball('#8a4a3a', [0, 0, 0], r); spots(40, (p, i) => b.ball(i % 3 ? '#4a1f2a' : '#ffb347', p, 0.62)); b.add(new THREE.SphereGeometry(r * 1.05, 24, 10, 0, 6.2832, 0, 0.95), '#fffaf0'); for (let i = 0; i < 9; i++) b.ball('#fffaf0', [Math.sin(i * 0.698) * r * 0.86, r * (0.56 - (i % 3) * 0.1), Math.cos(i * 0.698) * r * 0.86], [0.9, 1.5, 0.9]); b.ball('#ff3d58', [0, r * 1.16, 0], 0.9); }
  if (def.id === 'glitter') { b.ball('#8fa3c9', [0, 0, 0], r * 0.96); for (let j = 1; j < 12; j++) { const a = (j / 12) * Math.PI, n = Math.round(Math.sin(a) * 22); for (let i = 0; i < n; i++) { const t = (i / n) * 6.2832; b.add(new THREE.BoxGeometry(1.15, 1.15, 0.5), ['#ffffff', '#d6f3ff', '#ffd6ee', '#fff0b8', '#c9c4ff'][(i * 7 + j * 3) % 5], [Math.sin(a) * Math.sin(t) * r, Math.cos(a) * r, Math.sin(a) * Math.cos(t) * r], [0, 0, 0]); } } }
  if (def.id === 'moon') { b.ball('#ffd34d', [0, 0, 0], r); spots(17, (p, i) => { const k = 0.93; b.ball('#e8a52a', p.map((v) => v * k), [0.8 + (i % 4) * 0.32, 0.8 + (i % 4) * 0.32, 0.8 + (i % 4) * 0.32]); }); }
  if (def.id === 'beach') { for (let i = 0; i < 8; i++) b.add(new THREE.SphereGeometry(r, 6, 20, (i / 8) * 6.2832, 0.7854), ['#ff5a6e', '#ffffff', '#ffcf33', '#ffffff', '#37a6f4', '#ffffff', '#57cf9b', '#ffffff'][i]); b.ball('#ffffff', [0, r * 0.97, 0], [1.3, 0.5, 1.3]); }
  if (def.id === 'bowl') { b.ball('#3b2a7a', [0, 0, 0], r); for (const [x, z] of [[-1, 0.4], [1, 0.4], [0, -1.2]]) b.ball('#140a33', [x, r * 0.93, z], 0.62); for (let i = 0; i < 3; i++) b.ring('#7a5bd0', [0, 0, 0], r * 0.97, r * 0.06, [i * 1.05, i * 0.8, 0]); }
  return vinylPart(b, 0.1);
}

export class RoundThing {
  constructor(def, scene, land) {
    Object.assign(this, { def, land, x: def.x, z: def.z, vx: 0, vz: 0, pegged: true, home: false });
    this.mesh = buildRoundThing(def);
    this.spin = new THREE.Quaternion();
    scene.add(this.mesh);
    const peg = new ShapeBag(true);
    for (const s of [-1, 1]) peg.box('#ff6f5e', [s * def.r * 0.75, 1, 0], [1.1, 2.4, 3.6], [0, 0, s * 0.55]).ball('#ffd23f', [s * def.r * 0.75, 2.7, 0], 0.5);
    this.peg = vinylPart(peg, 0.06); scene.add(this.peg);
    this.place();
  }
  place() {
    const g = this.land.height(this.x, this.z);
    this.mesh.position.set(this.x, Math.max(g + this.def.r, this.def.r * 0.45), this.z);
    this.mesh.quaternion.copy(this.spin);
    this.peg.visible = this.pegged; this.peg.position.set(this.x, Math.max(0, g), this.z);
  }
  nudge(px, pz, vx, vz, reach) {
    const dx = this.x - px, dz = this.z - pz, d = Math.hypot(dx, dz), room = this.def.r + reach;
    if (d > room || d < 0.01 || this.pegged || this.home) return null;
    const nx = dx / d, nz = dz / d, into = Math.max(0, (vx - this.vx) * nx + (vz - this.vz) * nz);
    this.vx += nx * (into * 0.85 + 1.2); this.vz += nz * (into * 0.85 + 1.2);
    return { nx, nz, push: room - d, into };
  }
  // 歩くランドマークは布のしわを引きずる。沈みの中の丸い物は、そのすぐ後ろへ寄せられる。
  followFold(dt, giants) {
    let lead = null, near = 0.95;
    for (const g of giants) { const d = Math.hypot(g.x - this.x, g.z - this.z) / g.def.reach; if (g.walking && d < near) { near = d; lead = g; } }
    // 重い物ほどしわに乗らず、坂だけを頼りに転がる
    dt *= ROLLS[this.def.roll].fold;
    if (!lead || !dt) return;
    const fx = Math.sin(lead.heading), fz = Math.cos(lead.heading), back = lead.def.body + this.def.r;
    const dx = lead.x - fx * back - this.x, dz = lead.z - fz * back - this.z, d = Math.hypot(dx, dz) || 1, pull = 6 * Math.min(1, d / 25), pace = lead.def.stride * 0.6;
    this.vx += ((dx / d) * pull + (fx * pace - this.vx) * 0.7) * dt; this.vz += ((dz / d) * pull + (fz * pace - this.vz) * 0.7) * dt;
  }
  update(dt, giants) {
    if (this.pegged || this.home) { this.place(); return false; }
    const e = 3, gx = (this.land.height(this.x + e, this.z) - this.land.height(this.x - e, this.z)) / (2 * e), gz = (this.land.height(this.x, this.z + e) - this.land.height(this.x, this.z - e)) / (2 * e);
    this.vx -= gx * 17 * dt; this.vz -= gz * 17 * dt;
    if (restHeight(this.x, this.z) < -2) { const out = Math.hypot(this.x, this.z); this.vx -= (this.x / out) * 6 * dt; this.vz -= (this.z / out) * 6 * dt; } // 外海では浮いて岸へ戻る
    this.followFold(dt, giants);
    const v = Math.hypot(this.vx, this.vz), hold = Math.min(1, ((0.1 + 0.13 * v + 0.004 * v * v) * dt) / Math.max(v, 0.01));
    this.vx -= this.vx * hold; this.vz -= this.vz * hold;
    this.x += this.vx * dt; this.z += this.vz * dt;
    for (const g of giants) {
      const dx = this.x - g.x, dz = this.z - g.z, d = Math.hypot(dx, dz) || 1, room = g.def.body * 0.8 + this.def.r;
      if (d < room) { const nx = dx / d, nz = dz / d, into = this.vx * nx + this.vz * nz; this.x = g.x + nx * room; this.z = g.z + nz * room; if (into < 0) { this.vx -= nx * into * 1.35; this.vz -= nz * into * 1.35; } }
    }
    const far = Math.hypot(this.x, this.z); if (far > 560) { this.x *= 560 / far; this.z *= 560 / far; this.vx *= -0.3; this.vz *= -0.3; }
    if (v > 0.05) this.spin.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(this.vz / v, 0, -this.vx / v), (v * dt) / this.def.r));
    this.place();
    return Math.hypot(this.x, this.z) < MIDDLE_CATCH;
  }
}
