// ラッパ: 起きているランドマークを座席へ呼ぶ
export class HornCall {
  constructor(game) { this.game = game; this.calls = 0; }
  call(giant, seat) {
    const { game } = this;
    game.band.horn(); this.calls++;
    giant.callTo(seat);
    game.lastPlonk = null;
    game.cards.speak(giant.def.name, `To ${seat.name}. Mind your toes.`, giant.def.colour);
    game.figure.horn.visible = true; setTimeout(() => { game.figure.horn.visible = false; }, 1600);
  }
  wake(giant) {
    const { game } = this;
    giant.met = true; game.band.horn();
    game.cards.speak(giant.def.name, giant.def.hello, giant.def.colour, 7);
    game.cards.toast(`${giant.def.name} is awake`, `${giant.def.kind}, ${giant.def.tons} t. Sinks the land ${giant.def.dent} m. Press M to call.`, 'big');
    game.weights.addRipple(giant.x, giant.z, 2.5); game.keep();
  }
}
