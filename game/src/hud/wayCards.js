// 行き方の札: 時間・下りの割合・途中の発見・水
import { clock } from '../ways/wayTimes.js';

// full でない札は 2 行だけにして、走っている間の景色を空ける
export function wayCard(w, full = true) {
  const d = document.createElement('button');
  d.className = `way way${w.key}${w.quickest ? ' quickest' : ''}`;
  const extras = [`${Math.round(w.downhill * 100)}% downhill`, w.wet > 12 ? `${Math.round(w.wet)} m ${w.swims || w.onFoot ? 'to swim' : 'to float'}` : '', w.finds ? `${w.finds} open pocket${w.finds > 1 ? 's' : ''}` : ''].filter(Boolean).slice(0, 3);
  d.innerHTML = `<span class="key">${w.key}</span><span class="way-body"><b>${w.name}</b><i>${w.how}${w.wait ? `, sits at ${clock(w.wait)}` : ''}</i>${full ? `<em>${extras.join(' · ')}</em>` : w.finds ? `<em class="aside"> · ${extras.at(-1)}</em>` : ''}</span><span class="way-time">${clock(w.seconds)}${w.was ? `<small>now ${clock(w.was)}</small>` : ''}</span>`;
  return d;
}
// 選んだ後は、その 1 枚だけを残して放し方を書く
export function showChosenWay(host, way, goal) {
  const h = document.createElement('div');
  h.className = 'ways-head';
  h.innerHTML = `on the way to ${goal.name} <span class="key">X</span> let go`;
  host.hidden = false;
  host.replaceChildren(h, wayCard(way));
}
export function showWayCards(host, ways, goal) {
  host.replaceChildren(); host.hidden = !ways.length; if (!ways.length) return;
  const h = document.createElement('div'); h.className = 'ways-head'; h.innerHTML = `${ways.length} ways to ${goal.name}${goal.auto ? '' : ' <span class="key">X</span> drop'}`; host.append(h);
  for (const w of ways) host.append(wayCard(w, w.quickest));
}
