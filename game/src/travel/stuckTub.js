// 浴槽が坂や水で止まってしまった時に気づき、次の手を教える
const ADVICE = {
  hill: ['Too steep for the tub', 'Take a run at it, or press F to walk. R calls the tub to you.'],
  wall: ['Something is in the way', 'Back up with S and steer round it.'],
  water: ['The tub is adrift', 'Press F to swim. R calls the tub to you. Captain Suds in Soapham has floats.'],
};
export class StuckTub {
  constructor(cards) {
    this.cards = cards;
    this.still = 0;
    this.quiet = 0;
    this.sinceWet = 99;
  }
  watch(t, pushing, dt) {
    this.quiet -= dt;
    // 岸では浮いたり乗り上げたりをくり返すので、少し前まで浮いていたら水のせいと見る
    this.sinceWet = t.afloat ? 0 : this.sinceWet + dt;
    const slow = Math.hypot(t.vx, t.vz) < 1.6;
    this.still = t.mode === 'tub' && pushing && slow && !t.airborne ? this.still + dt : 0;
    if (this.still < 1.8 || this.quiet > 0) return;
    this.quiet = 25;
    this.still = 0;
    this.cards.toast(...ADVICE[this.sinceWet < 4 ? 'water' : t.grade < -0.12 ? 'hill' : 'wall'], 'big');
  }
}
