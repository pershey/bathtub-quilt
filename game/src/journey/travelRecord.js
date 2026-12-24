// 旅の記録: 本物の地面の絵に、通った線と座席と成果を重ねる
import { LandPicture } from '../map/landPicture.js';
import { stampGiant, stampRound } from '../map/giantStamps.js';
import { clock } from '../ways/wayTimes.js';

export class TravelRecord {
  constructor(game, host) { this.game = game; this.host = host; host.hidden = true; }
  show() {
    const { game, host } = this, size = 560, canvas = Object.assign(document.createElement('canvas'), { width: size * 2, height: size * 2 }), c = canvas.getContext('2d');
    game.picture.refresh(); c.scale(2, 2); c.drawImage(game.picture.canvas, 0, 0, size, size);
    const at = (x, z) => LandPicture.spot(x, z).map((v) => v * size);
    for (const [colour, width] of [['#3a1f4d', 5], ['#fff6c8', 2.6]]) { c.beginPath(); game.travelled.points.forEach((p, i) => (i && !p.jump ? c.lineTo(...at(p.x, p.z)) : c.moveTo(...at(p.x, p.z)))); c.lineWidth = width; c.lineJoin = 'round'; c.strokeStyle = colour; c.stroke(); }
    for (const g of game.giants) stampGiant(c, g.def.id, ...at(g.x, g.z), 40);
    for (const b of game.things) stampRound(c, b.def, ...at(b.x, b.z), 6);
    const t = game.travelled, n = (l, f) => l.filter(f).length;
    host.hidden = false; host.innerHTML = '<div class="record"><div class="record-map"></div><div class="record-side"></div></div>';
    host.querySelector('.record-map').append(canvas);
    host.querySelector('.record-side').innerHTML = `<h1>Everybody sat down.</h1><p>The whole quilt became one bowl, and the party rolled in by itself.</p>
      <dl>${[['time out', clock(game.clock)], ['by bathtub', `${(t.byTub / 1000).toFixed(1)} km`], ['on foot', `${(t.onFoot / 1000).toFixed(1)} km`], ['riding landmarks', `${(t.aboard / 1000).toFixed(1)} km`], ['fastest roll', `${Math.round(t.topSpeed * 3.6)} km/h`], ['horn calls', game.horn.calls], ['pockets found', `${n(game.pockets, (p) => p.taken)} of 24`], ['errands done', `${n(game.errands, (e) => e.done)} of 18`]].map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl><button class="go">Keep rolling</button>`;
    host.querySelector('.go').onclick = () => this.hide();
  }
  hide() { this.host.hidden = true; this.game.story.phase = 'after'; this.game.weights.curlUp(0); for (const g of this.game.giants) g.ease = 1; this.game.sendHome(); this.game.keep(); }
}
