// 本筋: 丸い物 6 つを真ん中へ → 6 体を輪に座らせる → 国じゅうが真ん中へ転がるお祭り
export const RING = Array.from({ length: 6 }, (_, i) => ({ id: `ring${i}`, name: 'the party ring', x: Math.sin(i * 1.0472 + 0.5) * 112, z: Math.cos(i * 1.0472 + 0.5) * 112 }));

export class PartyStory {
  constructor(game) { this.game = game; this.phase = 'gather'; this.since = 0; }
  next() {
    const open = this.game.things.filter((b) => !b.home), t = this.game.traveller;
    // 転がっている物を先に、同じなら近い物。杭のそばまで来ていればその物を選ぶ
    const far = (b) => Math.hypot(b.x - t.x, b.z - t.z) + (b.pegged && Math.hypot(b.x - t.x, b.z - t.z) > 60 ? 2000 : 0);
    return open.sort((a, b) => far(a) - far(b))[0];
  }
  now() {
    const { game } = this;
    if (this.phase === 'ring') return { key: 'ring', title: 'Everybody, sit!', hint: 'Six landmarks are walking to the Middle. Get there before the land does.' };
    if (this.phase === 'party') return { key: 'party', title: 'The Big Sit-Down', hint: 'Everything rolls to the Middle. So do you.' };
    if (this.phase === 'after') return { key: 'after', title: 'The quilt is yours', hint: 'Pockets and errands are still out there.' };
    const b = this.next();
    if (!b) { const asleep = game.giants.filter((g) => !g.met); return asleep.length ? { key: `wake${asleep.length}`, title: 'Wake every landmark', hint: `${asleep.length} still asleep. The party needs all six.` } : { key: 'call', title: 'Blow the horn at the Button', hint: 'All six things are in. Now call all six landmarks.' }; }
    const d = Math.round(Math.hypot(b.x - game.traveller.x, b.z - game.traveller.z)), mid = Math.round(Math.hypot(b.x, b.z));
    if (b.pegged) return { key: `peg-${b.def.id}`, title: `Free ${b.def.name}`, hint: `Pull its pegs, ${d} m from here.` };
    const v = Math.hypot(b.vx, b.vz), lead = game.giants.find((g) => Math.hypot(g.x - b.x, g.z - b.z) < 130);
    return { key: `roll-${b.def.id}`, title: `Roll ${b.def.name} to the Middle`, hint: v > 2 ? `Rolling, ${mid} m to go.` : lead ? `It rests by ${lead.def.name}. Call ${lead.def.name} nearer the Middle.` : `Stuck ${mid} m out. Seat a landmark on its downhill side.` };
  }
  thingArrived(b) {
    const { game } = this;
    b.home = true; b.vx = b.vz = 0; const i = game.things.indexOf(b), a = i * 1.0472; b.x = Math.sin(a) * 52; b.z = Math.cos(a) * 52;
    game.band.chime(); game.bubbles.burst(b.x, 45, b.z, 40, 9, { vy: 12, fall: 14, size: 0.7, life: 2.2, colours: ['#ff4f6d', '#ffcf33', '#22b8b0', '#ffffff'] });
    const n = game.things.filter((o) => o.home).length;
    game.cards.toast(`${b.def.name} is in the Middle`, `${n} of 6. ${n < 6 ? `${6 - n} to go.` : 'Now everybody has to sit.'}`, 'big'); game.setGoal(null); game.keep();
  }
  gatherRing() {
    const { game } = this; this.phase = 'ring'; game.band.horn();
    const free = [...RING]; // 近い席から割り当てる
    for (const g of game.giants) { free.sort((p, q) => Math.hypot(p.x - g.x, p.z - g.z) - Math.hypot(q.x - g.x, q.z - g.z)); g.ease = 0.27; g.callTo(free.shift()); }
    game.cards.toast('The horn goes out', 'Forty, thirty, fifty-five, fifteen, ninety, seventy tons.', 'big');
  }
  update(dt) {
    const { game } = this; this.since += dt;
    if (this.phase === 'ring' && game.giants.every((g) => !g.walking)) { this.phase = 'party'; this.since = 0; game.band.plonk(); game.camera.shake = 3; game.cards.announce('THE BIG SIT-DOWN', 'three hundred tons, one bowl', '#ff4f6d'); }
    if (this.phase !== 'party') return;
    if (Math.random() < dt * 14) game.bubbles.burst(game.traveller.x + (Math.random() - 0.5) * 60, game.traveller.y + 14, game.traveller.z + (Math.random() - 0.5) * 60, 9, 5, { vy: 7, fall: 6, size: 0.5, life: 3, colours: ['#ff4f6d', '#ffcf33', '#22b8b0', '#8a55e8', '#ffffff'] });
    if (this.since > 11 && !this.shown) { this.shown = true; game.record.show(); }
  }
}
