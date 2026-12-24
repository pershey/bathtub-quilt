// E でできることを 1 つ選ぶ: 杭を抜く、起こす、乗る、降りる、話す、全員を呼ぶ
export function nearbyDeeds(game) {
  const t = game.traveller, gap = (o) => Math.hypot(o.x - t.x, o.z - t.z);
  if (t.mode === 'aboard') return { key: 'E', text: `slide down from ${game.aboard.def.name}`, act: () => game.climbDown() };
  const b = game.things.find((o) => o.pegged && gap(o) < o.def.r + 8);
  if (b) return { key: 'E', text: `pull the pegs from ${b.def.name}`, act: () => { b.pegged = false; game.story.turnTo(b); game.band.pop(); game.cards.speak(game.figure.name ?? 'Pim', 'Off you go. Wherever the land is lowest.', '#ff5a2e'); game.cards.toast(`${b.def.name.replace(/^the/, 'The')} is loose`, b.def.plea); game.setGoal(null); game.keep(); } };
  if (game.story.phase === 'gather' && !game.story.next() && gap({ x: 0, z: 0 }) < 60 && game.giants.every((g) => g.met)) return { key: 'E', text: 'blow the horn for all six', act: () => game.story.gatherRing() };
  const s = game.folk.signs.find((o) => !o.done && gap(o) < 7);
  if (s) return { key: 'E', text: s.taken ? `${s.errand.who}: ${game.errandBook.gauge(s)}` : `listen to ${s.errand.who}`, act: () => game.errandBook.take(s) };
  const g = game.giants.find((o) => gap(o) < o.def.body + 12);
  if (g && !g.met) return { key: 'E', text: `wake ${g.def.kind}`, act: () => game.horn.wake(g) };
  if (g) return { key: 'E', text: `climb aboard ${g.def.name}`, act: () => game.climbAboard(g) };
  if (t.mode === 'foot' && game.parked && gap(game.parked) < 7) return { key: 'F', text: 'get back in the tub', act() {} };
  return null;
}
