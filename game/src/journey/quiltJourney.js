// 1 回の旅のすべての状態をつなぐ
import { seatById } from '../giants/walkingLandmarks.js';
import { rollBathtub } from '../travel/bathtubRoll.js';
import { BIG } from '../travel/bathtubModel.js';
import { walkPim } from '../travel/onFoot.js';
import { compareWays } from '../ways/waysToGetThere.js';
import { showWayCards, showChosenWay } from '../hud/wayCards.js';
import { StuckTub } from '../travel/stuckTub.js';
import { stretchPockets } from '../tasks/stretchedPockets.js';
import { nearbyDeeds } from './nearbyDeeds.js';
import { keepQuilt } from './savedQuilt.js';

export class QuiltJourney {
  constructor(parts) {
    Object.assign(this, parts);
    this.traveller = { x: -52, z: 408, y: 0, vx: 0, vy: 0, vz: 0, heading: 2.72, steer: 0, mode: 'tub', groundY: 0, airborne: false, airTime: 0, landed: 0, stride: 0, skid: 0, grade: 0, roll: 0 };
    this.parked = null; this.aboard = null; this.goal = null; this.ways = []; this.clock = 0; this.time = 0; this.seen = new Set(); this.running = false; this.mapAge = 0;
    this.parts = { plug: false, springs: false, curtain: false };
    this.tub.showParts(this.parts); this.stuck = new StuckTub(this.cards);
  }
  start() { const t = this.traveller; t.y = t.groundY = this.land.surface(t.x, t.z); this.running = true; this.camera.snap(); if (!this.goal) this.followStory(); }
  seatTaken(seat) { return this.giants.some((g) => g.seat?.id === seat.id || g.target?.seat.id === seat.id); }
  setGoal(goal) { this.goal = goal; this.goalKey = null; this.ways = []; this.chosen.clear(); this.waysAge = 9; }
  // 本筋の行き先が変わった時だけ設定し直す（選んだ行き方を消さないため）
  followStory() {
    const { key, goal } = this.story.whereTo();
    if (key === this.goalKey) return;
    this.setGoal(goal);
    this.goalKey = key;
  }
  keep() { keepQuilt(this); }
  takeWay(way) {
    if (way.key === 3 && way.giant && !way.giant.walking) this.horn.call(way.giant, way.seat);
    const { mode, afloat } = this.traveller;
    if (way.onFoot && mode === 'tub') this.switchMode();
    // 浴槽の行き方を徒歩で選んだら、浴槽を呼んで乗り込む
    if (!way.onFoot && mode === 'foot' && !afloat) { this.callTub(); this.switchMode(); }
    this.chosen.take(way, this.goal); this.ways = []; showChosenWay(this.cards.ways, way, this.goal); this.band.pop();
  }
  switchMode() {
    const t = this.traveller;
    if (this.aboard) return this.climbDown();
    if (t.mode === 'tub') { this.parked = { x: t.x, z: t.z, heading: t.heading }; t.mode = 'foot'; t.x += Math.cos(t.heading) * 2.6; t.z -= Math.sin(t.heading) * 2.6; t.vx *= 0.2; t.vz *= 0.2; } else if (this.parked) {
      if (Math.hypot(this.parked.x - t.x, this.parked.z - t.z) > 7) { this.cards.toast('The tub is not here', 'Press R and it comes to you.'); return null; }
      Object.assign(t, { mode: 'tub', x: this.parked.x, z: this.parked.z, heading: this.parked.heading, vx: 0, vz: 0 }); this.parked = null;
    }
    this.camera.snap(); return null;
  }
  climbAboard(g) { if (this.traveller.mode === 'tub') this.parked = { x: this.traveller.x, z: this.traveller.z, heading: this.traveller.heading }; this.aboard = g; this.traveller.mode = 'aboard'; this.camera.snap(); this.camera.swing = g.model.side ?? 0.5; this.cards.speak(g.def.name, 'Hold on to something soft.', g.def.colour); }
  climbDown() { const t = this.traveller, g = this.aboard, r = g.def.body + 7; this.aboard = null; t.mode = 'foot'; this.camera.swing = 0; t.x = g.x + Math.cos(g.heading) * r; t.z = g.z - Math.sin(g.heading) * r; t.vx = t.vz = t.vy = 0; t.y = t.groundY = this.land.surface(t.x, t.z); this.camera.snap(); }
  callTub() { const t = this.traveller; if (t.mode !== 'foot') return; this.parked = { x: t.x + Math.cos(t.heading) * 3.4, z: t.z - Math.sin(t.heading) * 3.4, heading: t.heading }; this.bubbles.burst(this.parked.x, this.land.surface(this.parked.x, this.parked.z) + 1, this.parked.z, 24, 4, { size: 0.4, life: 1.2 }); this.band.pop(); }
  sendHome() { const free = Object.values(seatById).filter((s) => s.id !== 'button'); for (const g of this.giants) { const s = seatById[g.def.seat] ?? free[0]; g.callTo(s); } }

  step(dt, input) {
    this.clock += dt; this.time += dt;
    const t = this.traveller;
    this.weights.update(dt);
    for (const g of this.giants) g.update(dt, this.time, this.giants, this);
    if (!this.running) return;
    if (t.mode === 'tub') { rollBathtub(t, input, this.land, this.parts, dt); t.roll += (t.along * dt) / 0.72; } else if (t.mode === 'foot') walkPim(t, input, this.camera.yaw, this.land, dt);
    else { const g = this.aboard, [lx, ly, lz] = g.model.look, wasX = t.x, wasZ = t.z; t.x = g.x + Math.sin(g.heading) * lz + Math.cos(g.heading) * lx; t.z = g.z + Math.cos(g.heading) * lz - Math.sin(g.heading) * lx; const far = Math.hypot(t.x - wasX, t.z - wasZ), real = g.walking && far < 60 * dt ? 1 / dt : 0; t.vx = (t.x - wasX) * real; t.vz = (t.z - wasZ) * real; t.afloat = t.airborne = false; t.y = g.group.position.y + ly; t.heading += (g.heading - t.heading) * Math.min(1, dt * 2) - input.steer * dt * 1.4; t.grade = 0; }
    if (t.mode !== 'aboard') this.bumpInto(t);
    for (const b of this.things) {
      if (b.update(dt, this.giants)) this.story.thingArrived(b);
      const hit = t.mode !== 'aboard' && b.nudge(t.x, t.z, t.vx, t.vz, t.mode === 'tub' ? 2.2 : 0.8);
      if (hit) { t.x -= hit.nx * hit.push; t.z -= hit.nz * hit.push; t.vx -= hit.nx * hit.into * 0.7; t.vz -= hit.nz * hit.into * 0.7; if (hit.into > 3) this.band.thud(0.3); }
    }
    if (t.landed) { if (t.landed > 0.25) { this.weights.addRipple(t.x, t.z, t.landed * 0.9); this.bubbles.burst(t.x, t.y + 0.4, t.z, 18, 6, { size: 0.35, life: 1, ring: 1.4 }); this.band.thud(t.landed * 0.5); } t.squash = t.landed; t.landed = 0; }
    this.stuck.watch(t, input.go > 0, dt); this.notice(dt); this.errandBook.update(dt); this.story.update(dt); this.travelled.update(t);
    const arrived = this.chosen.update(dt, t);
    if (arrived) { showWayCards(this.cards.ways, [], null); const gap = Math.round(arrived.guess - arrived.spent); this.cards.toast(`${arrived.way.name}: there in ${Math.round(arrived.spent)} s`, gap >= 0 ? `${gap} s quicker than the card said.` : `${-gap} s slower than the card said.`); }
    if (this.goal && Math.hypot(this.goal.x - t.x, this.goal.z - t.z) < 14 && !this.goal.auto) this.setGoal(null);
  }
  bumpInto(t) {
    const hard = this.bumps.push(t, t.mode === 'tub' ? 1.7 : 0.6, 0.35); if (hard > 6) this.band.thud(0.35);
    for (const g of this.giants) { const dx = t.x - g.x, dz = t.z - g.z, d = Math.hypot(dx, dz) || 1, room = g.def.body * 0.72; if (d < room) { const nx = dx / d, nz = dz / d, into = t.vx * nx + t.vz * nz; t.x = g.x + nx * room; t.z = g.z + nz * room; if (into < 0) { t.vx -= nx * into * 1.4; t.vz -= nz * into * 1.4; } } }
  }
  // まわりに気づく: 地区、開いたポケット、行き方の見直し
  notice(dt) {
    const t = this.traveller, d = this.land.districtAt(t.x, t.z);
    if (this.land.height(t.x, t.z) > 0 && this.here !== d.id) { this.here = d.id; if (!this.seen.has(d.id)) { this.seen.add(d.id); this.cards.announce(d.name, d.line, d.a); } }
    const opened = stretchPockets(this.pockets, this.land, this.time);
    if (opened && this.clock > 3) { const far = Math.hypot(opened.x - t.x, opened.z - t.z); if (far < 260) this.tellOfSeam(far); }
    for (const p of this.pockets) if (p.open && Math.hypot(p.x - t.x, p.z - t.z) < 5) { p.taken = true; this.band.chime(); this.bubbles.burst(p.x, t.y + 1.5, p.z, 26, 5, { vy: 7, fall: 9, size: 0.35, life: 1.4, colours: ['#ffe27a', '#ffffff', '#ff7eb6'] }); const n = this.pockets.filter((q) => q.taken).length; this.cards.toast(`Pocket ${n} of 24: ${p.find}`, n % 6 === 0 ? 'Every landmark now walks a little faster.' : 'The land only opens it when somebody heavy sits near.'); if (n % 6 === 0) for (const g of this.giants) g.def.stride *= 1.12; this.keep(); }
    this.waysAge = (this.waysAge ?? 0) + dt;
    if (!this.chosen.way) { const beside = this.things.find((b) => b.pegged && Math.hypot(b.x - t.x, b.z - t.z) < b.def.r + 14); if (beside) this.story.turnTo(beside); }
    if (!this.goal || this.goal.auto) this.followStory();
    if (this.goal && !this.chosen.way && this.waysAge > 1.5) { this.waysAge = 0; const far = Math.hypot(this.goal.x - t.x, this.goal.z - t.z) > 70; this.ways = far && t.mode !== 'aboard' ? compareWays(t, this.goal, this.land, this.weights, this.giants, this.parts, this.pockets) : []; this.chosen.suggest(this.ways); showWayCards(this.cards.ways, this.ways, this.goal); }
    if (!this.goal && !this.chosen.way && this.ways.length + this.cards.ways.childElementCount) { this.ways = []; showWayCards(this.cards.ways, [], null); }
  }
  // 足元をいちばん沈めているランドマークを言葉にする
  sinker() {
    if (this.weights.curl > 3) return `the rim is up ${Math.round(this.weights.curl)} m`;
    const t = this.traveller, all = Math.round(-this.weights.sagAt(t.x, t.z)); if (all < 2) return 'nobody heavy near';
    let most = 0, who = null;
    for (const g of this.giants) { const d = this.weights.dents[g.slot], q = ((t.x - d.x) ** 2 + (t.z - d.y) ** 2) / (d.w * d.w), s = q < 1 ? d.z * (1 - q) ** 2 : 0; if (s > most) { most = s; who = g; } }
    return who ? `${all} m down here, by ${who.met ? who.def.name : 'a sleeper'}` : '';
  }
  handleKeys(keys) {
    if (keys.tap('KeyF')) this.switchMode();
    if (keys.tap('KeyR')) this.callTub();
    const deed = nearbyDeeds(this); this.cards.showPrompt(deed); if (deed && keys.tap('KeyE')) deed.act();
    for (const k of [1, 2, 3]) if (keys.tap(`Digit${k}`) && this.ways[k - 1]) this.takeWay(this.ways[k - 1]);
    if (keys.tap('KeyX')) this.letGo();
  }
  // X: 選んだ行き方を放す。選んでいなければ、自分で決めた行き先を取り下げて本筋へ戻る
  letGo() {
    if (this.chosen.way) this.chosen.clear();
    else if (this.goal && !this.goal.auto) this.setGoal(null);
    this.waysAge = 9;
    showWayCards(this.cards.ways, [], null);
  }
  onStomp(g) { const d = Math.hypot(g.x - this.traveller.x, g.z - this.traveller.z); if (d < 300) { this.band.thud(0.55 * (1 - d / 300)); this.camera.shake = Math.max(this.camera.shake, (1 - d / 300) * g.def.tons * 0.012); } this.puffRing(g, 10, 0.9); }
  // 続けて開いた縫い目は 1 枚の知らせにまとめ、いちばん近い物の距離を言う
  tellOfSeam(far) {
    const s = this.seams, more = s?.card.isConnected && this.clock - s.since < 4;
    const count = more ? s.count + 1 : 1, near = more ? Math.min(s.near, far) : far;
    if (more) s.card.remove();
    const card = this.cards.toast(count > 1 ? `${count} seams have stretched open` : 'A seam has stretched open', `${count > 1 ? 'The nearest' : 'Something'} gapes ${Math.round(near)} m away.`);
    this.seams = { card, count, near, since: more ? s.since : this.clock };
    this.band.pop();
  }
  onPlonk(g) { const d = Math.hypot(g.x - this.traveller.x, g.z - this.traveller.z); this.band.plonk(); this.camera.shake = Math.max(this.camera.shake, Math.max(0, 1 - d / 500) * 2.4); this.puffRing(g, 34, 2.2); this.popFluff(g); g.satAt = this.clock; if (d > 380) this.cards.toast('PLONK',`${g.def.name} sat down on ${g.seat.name}. The land sank ${Math.round(g.def.dent)} m.`, 'big'); this.mapAge = 99; this.waysAge = 9; if (this.story.phase === 'gather') this.keep(); }
  // 座った衝撃で、布にのっていた毛玉が四方へ跳ね上がる
  popFluff(g) { this.bubbles.burst(g.x, g.group.position.y + 3, g.z, 64, 15, { ring: g.def.body * 1.1, vy: 27, fall: 17, size: 1.5, life: 3.4, colours: ['#ffffff', '#ff5f9a', '#ffe27a', '#46c7f0', '#86d06a'] }); }
  puffRing(g, n, size) { this.bubbles.burst(g.x, g.group.position.y + 1.5, g.z, n, 13, { ring: g.def.body * 0.9, vy: 4, size, grow: 1.6, life: 1.5, colour: '#fff3e0' }); }

  pose(dt) {
    const t = this.traveller, { tub, figure } = this, tubAt = t.mode === 'tub' ? t : this.parked;
    t.squash = (t.squash ?? 0) * Math.exp(-dt * 6);
    if (tubAt) {
      const y = t.mode === 'tub' ? t.y : this.land.surface(tubAt.x, tubAt.z), s = this.land.slope(tubAt.x, tubAt.z), h = tubAt.heading, moving = t.mode === 'tub';
      const wantPitch = moving && t.airborne ? -t.vy * 0.025 : Math.atan(-(s.x * Math.sin(h) + s.z * Math.cos(h))), wantBank = Math.atan(s.x * Math.cos(h) - s.z * Math.sin(h));
      this.pitch = (this.pitch ?? 0) + (wantPitch - (this.pitch ?? 0)) * Math.min(1, dt * 9); this.bank = (this.bank ?? 0) + (wantBank - (this.bank ?? 0)) * Math.min(1, dt * 9);
      const float = moving && t.afloat ? Math.sin(this.time * 2) * 0.12 - 0.35 : 0;
      tub.root.position.set(tubAt.x, y + float, tubAt.z); tub.root.rotation.set(this.pitch, h, this.bank, 'YXZ');
      const v = moving ? Math.hypot(t.vx, t.vz) : 0;
      tub.hull.rotation.z = moving ? t.steer * Math.min(0.24, v * 0.011) + t.skid * 0.016 : 0; tub.hull.position.y = -t.squash * 0.4 + Math.sin(this.time * 19) * Math.min(0.03, v * 0.001); tub.hull.scale.set(1 + t.squash * 0.13, 1 - t.squash * 0.2, 1 + t.squash * 0.1);
      tub.animate(t.roll, moving ? -t.steer : 0, v, this.time);
    }
    const r = figure.root;
    tub.root.scale.setScalar(BIG); r.scale.setScalar(t.mode === 'tub' ? 1 : BIG);
    if (t.mode === 'tub') { if (r.parent !== tub.hull) tub.hull.add(r); r.position.set(0, 1.0, -0.75); r.rotation.set(0, 0, t.steer * 0.12); figure.sit(t.steer); if (t.airborne && t.airTime > 0.35) figure.cheer(this.time); } else {
      if (r.parent !== this.scene) this.scene.add(r); r.position.set(t.x, t.y - (t.afloat && t.mode === 'foot' ? 1.2 : 0), t.z); r.rotation.set(0, t.heading, 0); if (t.mode === 'foot') figure.stride(t.stride, Math.min(0.9, t.along * 0.1)); else figure.stride(0, 0);
    }
    if (t.mode === 'tub' && !t.airborne) { this.bubbles.followTub(t, dt); if (!t.afloat) this.bubbles.kickFluff(t, dt); this.tracks.press(t, this.land); }
    this.bubbles.update(dt);
  }
}
