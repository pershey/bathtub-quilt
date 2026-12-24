// 地図の右側: 6 体の重さと行き方の比較
import { stampCanvas, stampGiant } from './giantStamps.js';
import { clock } from '../ways/wayTimes.js';
import { wayCard } from '../hud/wayCards.js';

export function drawPanel(map) {
  const { game, panel, picked, hover } = map;
  panel.replaceChildren();
  const add = (cls, html) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; panel.append(d); return d; };
  add('panel-title', 'THE QUILT, AS IT LIES NOW');
  add('panel-rule', picked ? (hover ? `If <b>${picked.def.name}</b> sits on <b>${hover.name}</b>, the land sinks ${picked.def.dent} m and ${clock(Math.hypot(hover.x - picked.x, hover.z - picked.z) / picked.def.stride)} goes by. Click to call.` : `<b>${picked.def.name}</b> is listening. Point at a free seat to see the land sink.`) : 'Heavy landmarks press the land down. Everything rolls to them. Pick one, then a seat.');
  const row = add('panel-giants', '');
  for (const g of game.giants) {
    const b = document.createElement('button');
    b.className = `giant-chip${picked === g ? ' on' : ''}${g.met ? '' : ' asleep'}`;
    b.append(stampCanvas(40, (c, x, y) => stampGiant(c, g.def.id, x, y, 38)));
    b.insertAdjacentHTML('beforeend', `<span><b>${g.met ? g.def.name : '???'}</b><i>${g.def.tons} t, sinks ${g.def.dent} m</i><i>${g.walking ? 'walking' : picked === g && hover ? `trying ${hover.name}` : g.met ? `on ${g.seat?.name ?? 'the move'}` : 'asleep, wake on foot'}</i></span>`);
    b.onclick = () => { if (!g.met || g.walking) return; map.restore(); map.hover = null; map.picked = picked === g ? null : g; drawPanel(map); };
    row.append(b);
  }
  add('panel-title small', game.goal ? `${['', 'ONE WAY', 'TWO WAYS', 'THREE WAYS'][map.ways.length]} TO ${game.goal.name.toUpperCase()}${picked && hover ? ' THEN' : ''}` : 'CLICK A PLACE TO COMPARE WAYS');
  for (const w of map.ways) { const card = wayCard(w); card.onclick = () => map.takeWay(w.key); panel.append(card); }
  add('panel-foot', `<span class="key">M</span> close <i class="dash walked"></i> where you have been`);
}
