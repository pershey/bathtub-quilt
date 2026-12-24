// 歩くランドマークの動き: 眠る → 起きる → 呼ばれて歩く → 座る。沈みは歩いている間もついて動く。
import * as THREE from '../../vendor/three.module.min.js';
import { GIANTS } from './giantRoster.js';
import { SEATS } from '../land/quiltCountry.js';
import { buildFairgroundSnail } from './fairgroundSnail.js';
import { buildCakeHen } from './cakeHen.js';
import { buildGumballOwl } from './gumballOwl.js';
import { buildClockFlamingo } from './clockFlamingo.js';
import { buildTeapotElephant } from './teapotElephant.js';
import { buildJukeboxToad } from './jukeboxToad.js';

const BUILDERS = { waltzer: buildFairgroundSnail, sponge: buildCakeHen, gumbo: buildGumballOwl, ticktock: buildClockFlamingo, kettle: buildTeapotElephant, boomer: buildJukeboxToad };
export const seatById = Object.fromEntries(SEATS.map((s) => [s.id, s]));

export class WalkingLandmark {
  constructor(def, slot, weights, land) {
    Object.assign(this, { def, slot, weights, land });
    this.seat = seatById[def.seat];
    this.x = this.seat.x; this.z = this.seat.z;
    this.heading = Math.atan2(-this.x, -this.z);
    this.met = !!def.awake;
    this.going = 0; this.walk = slot; this.press = 1; this.target = null; this.hop = 0;
    this.model = BUILDERS[def.id]();
    this.group = new THREE.Group();
    this.group.add(this.model.root);
    this.settle();
  }
  get walking() { return !!this.target; }
  settle() { this.weights.setDent(this.slot, this.x, this.z, this.def.dent * this.press, this.def.reach); }
  callTo(seat) { this.target = { x: seat.x, z: seat.z, seat }; this.seat = null; this.walked = 0; }
  placeAt(seat) { this.seat = seat; this.target = null; this.x = seat.x; this.z = seat.z; this.press = 1; this.settle(); }
  update(dt, time, others, world) {
    if (this.target) this.stepToward(dt, others, world);
    this.going += ((this.target ? 1 : 0) - this.going) * Math.min(1, dt * 3);
    const wanted = this.target ? 0.92 : 1;
    this.press += (wanted * (this.ease ?? 1) - this.press) * Math.min(1, dt * 2.2);
    this.settle();
    const ground = Math.max(-5, this.land.height(this.x, this.z));
    this.group.position.set(this.x, ground + this.hop, this.z);
    this.group.rotation.y = this.heading;
    const s = this.land.slope(this.x, this.z);
    this.group.rotation.x = 0; this.group.rotation.z = 0; this.lean = s;
    this.model.move(time, this.walk, this.going);
  }
  // 後ろを転がってくる物があれば、置いていかないように歩みをゆるめる
  patience(world) {
    let pace = 1;
    for (const b of world.things ?? []) {
      if (b.pegged || b.home) continue;
      const far = Math.hypot(b.x - this.x, b.z - this.z) / this.def.reach;
      if (far < 0.95) pace = Math.min(pace, far > 0.5 ? 0.12 : 0.6);
    }
    return pace;
  }
  stepToward(dt, others, world) {
    const dx = this.target.x - this.x, dz = this.target.z - this.z, gap = Math.hypot(dx, dz) || 0.01;
    let ax = dx / gap, az = dz / gap;
    for (const o of others) {
      if (o === this) continue;
      const ox = this.x - o.x, oz = this.z - o.z, d = Math.hypot(ox, oz), room = this.def.body + o.def.body + 34;
      if (d < room && gap > 30) { const push = (room - d) / room * 2.2; ax += (ox / d - oz / d * 0.8) * push; az += (oz / d + ox / d * 0.8) * push; }
    }
    const want = Math.atan2(ax, az);
    let turn = ((want - this.heading + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    this.heading += Math.max(-1.1 * dt, Math.min(1.1 * dt, turn));
    const pace = this.def.stride * Math.max(0.15, Math.cos(turn)) * Math.min(1, 0.35 + gap / 40) * this.patience(world);
    const before = Math.floor(this.walk / Math.PI);
    this.walk += dt * (this.model.hops ? 2.6 : 3.4);
    const move = Math.min(gap, pace * dt * (this.model.hops ? 1.5 * Math.abs(Math.sin(this.walk)) : 1));
    this.x += Math.sin(this.heading) * move; this.z += Math.cos(this.heading) * move;
    this.hop = this.model.hops ? Math.abs(Math.sin(this.walk)) * 17 : 0;
    if (Math.floor(this.walk / Math.PI) !== before) {
      this.weights.addRipple(this.x, this.z, this.model.hops ? 3.4 : 0.5 + this.def.tons * 0.012);
      world.onStomp?.(this);
    }
    if (gap < 2.5 || (gap < 14 && Math.abs(turn) > 1.2)) {
      this.seat = this.target.seat; this.x = this.seat.x; this.z = this.seat.z; this.target = null; this.hop = 0;
      this.weights.addRipple(this.x, this.z, 1.5 + this.def.tons * 0.035);
      world.onPlonk?.(this);
    }
  }
}

export function gatherLandmarks(weights, land, scene) {
  return GIANTS.map((def, slot) => {
    const g = new WalkingLandmark(def, slot, weights, land);
    scene.add(g.group);
    return g;
  });
}
