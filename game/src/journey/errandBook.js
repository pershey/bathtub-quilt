// 頼まれごとを受け、地面がその形になった瞬間に済ませる。部品もここでもらう。
import { errandDone, errandGauge, errandSpot } from '../tasks/errandChecks.js';

export const PART_NAMES = { plug: ['The Plug and Floats', 'the tub now crosses water'], springs: ['The Bed Springs', 'Space hops nearly twice as high'], curtain: ['The Curtain Sail', 'more push, and hills stop hurting'] };

export class ErrandBook {
  constructor(game) { this.game = game; this.wait = 0; }
  take(sign) {
    const { game } = this, e = sign.errand;
    sign.taken = true; e.taken = true; this.current = sign;
    game.cards.speak(e.who, e.ask, '#22b8b0', 8);
    const spot = errandSpot(e); game.setGoal({ x: spot[0], z: spot[1], name: `${e.who}'s spot`, errand: e.id });
    game.keep();
  }
  // いちばん新しく受けて、まだ済んでいない頼まれごと
  open() {
    if (this.current && !this.current.done) return this.current;
    this.current = this.game.folk.signs.find((s) => s.taken && !s.done) ?? null;
    return this.current;
  }
  gauge(sign) { return errandGauge(sign.errand, this.game.land, this.game.giants); }
  update(dt) {
    this.wait -= dt; if (this.wait > 0) return; this.wait = 0.4;
    const { game } = this;
    for (const s of game.folk.signs) {
      if (!s.taken || s.done || !errandDone(s.errand, game.land, game.giants)) continue;
      s.done = s.errand.done = true; game.band.chime();
      if (game.goal?.errand === s.errand.id) game.setGoal(null);
      game.cards.toast(`Errand done for ${s.errand.who}`, s.errand.thanks);
      if (s.errand.reward) this.fit(s.errand.reward);
      game.keep();
    }
  }
  fit(part) { const { game } = this; game.parts[part] = true; game.tub.showParts(game.parts); game.cards.toast(PART_NAMES[part][0], `Fitted. ${PART_NAMES[part][1]}.`, 'big'); }
}
