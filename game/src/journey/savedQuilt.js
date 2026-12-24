// 途中の様子を端末に残す
const KEY = 'plonk-quilt-1';
export function keepQuilt(g) {
  try { localStorage.setItem(KEY, JSON.stringify({ t: [g.traveller.x, g.traveller.z, g.traveller.heading], parts: g.parts, phase: g.story.phase === 'after' ? 'after' : 'gather', giants: g.giants.map((o) => [o.met, (o.seat ?? o.target?.seat)?.id]), things: g.things.map((b) => [b.home, b.pegged, b.x, b.z]), pockets: g.pockets.map((p) => p.taken), errands: g.errands.map((e) => [!!e.taken, !!e.done]), clock: g.clock, goal: g.goal && !g.goal.auto ? g.goal : null })); } catch { /* 保存できない環境では続きなしで遊ぶ */ }
}
export function savedQuilt() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }
export function forgetQuilt() { try { localStorage.removeItem(KEY); } catch { /* 同上 */ } }
export function restoreQuilt(g, s, seatById) {
  Object.assign(g.traveller, { x: s.t[0], z: s.t[1], heading: s.t[2] }); Object.assign(g.parts, s.parts); g.tub.showParts(g.parts); g.clock = s.clock; g.story.phase = s.phase;
  if (s.goal) g.setGoal(s.goal);
  s.giants.forEach(([met, seat], i) => { g.giants[i].met = met; if (seatById[seat]) g.giants[i].placeAt(seatById[seat]); });
  s.things.forEach(([home, pegged, x, z], i) => Object.assign(g.things[i], { home, pegged, x, z }));
  s.pockets.forEach((v, i) => { g.pockets[i].taken = v; });
  s.errands.forEach(([taken, done], i) => { Object.assign(g.errands[i], { taken, done }); Object.assign(g.folk.signs[i], { taken, done }); });
}
