// 画面の四辺に置く札: 任務、走りの計器、発見の数、声、操作の案内
import { stampCanvas, stampRound } from '../map/giantStamps.js';

export class ScreenCards {
  constructor(host) {
    this.host = host;
    const make = (cls) => { const d = document.createElement('div'); d.className = cls; host.append(d); return d; };
    this.task = make('card task'); this.ways = make('ways'); this.gauge = make('card gauge'); this.tally = make('tally'); this.prompt = make('prompt'); this.voice = make('voice'); this.toasts = make('toasts'); this.place = make('place');
    this.voice.hidden = this.prompt.hidden = this.ways.hidden = true;
    this.said = {};
  }
  put(el, key, html) { if (this.said[key] !== html) { this.said[key] = html; el.innerHTML = html; } }
  showTask(game) {
    const s = game.story.now(), asked = game.errandBook.open(), errand = asked && s.key !== `errand-${asked.errand.id}` ? `<b>${asked.errand.who}</b> ${game.errandBook.gauge(asked)}` : '';
    if (this.taskKey === s.key) { this.put(this.task.querySelector('.hint'), 'hint', s.hint); this.put(this.task.querySelector('.asked'), 'asked', errand); return; }
    this.taskKey = s.key; this.said.hint = this.said.asked = null;
    this.task.innerHTML = `<div class="task-row"></div><b>${s.title}</b><div class="hint">${s.hint}</div><div class="asked"></div>`;
    const row = this.task.querySelector('.task-row');
    for (const b of game.things) { const c = stampCanvas(26, (ctx, x, y) => stampRound(ctx, b.def, x, y, 9)); c.className = b.home ? 'got' : 'todo'; row.append(c); }
    row.insertAdjacentHTML('beforeend', `<span>${game.things.filter((b) => b.home).length}/6 in the Middle</span>`);
  }
  // 速さと傾き、そしていま足元を沈めているのは誰か
  showGauge(t, sunk) {
    const kmh = Math.round(Math.hypot(t.vx, t.vz) * 3.6), pct = Math.round((t.grade || 0) * 100);
    const lean = t.mode === 'aboard' ? (kmh > 2 ? 'riding along' : 'sitting still') : t.afloat ? 'afloat' : t.airborne ? 'in the air' : pct > 1 ? `downhill ${pct}%` : pct < -1 ? `uphill ${-pct}%` : 'level';
    this.put(this.gauge, 'gauge', `<span class="speed">${kmh}</span><span class="unit">km/h<br><b>${{ tub: 'bathtub', foot: 'on foot', aboard: 'aboard' }[t.mode]}</b></span><span class="lean ${pct > 1 ? 'down' : pct < -1 ? 'up' : ''}"><i style="transform:rotate(${Math.max(-35, Math.min(35, pct * 1.4))}deg)"></i><span>${lean}<em>${sunk}</em></span></span>`);
  }
  // 発見の数は、増えた時に帯が光る
  showTally(game) {
    const n = (list, f) => list.filter(f).length, before = this.said.tally;
    this.put(this.tally, 'tally', [['landmarks awake', `${n(game.giants, (g) => g.met)}/6`], ['pockets found', `${n(game.pockets, (p) => p.taken)}/24`], ['errands done', `${n(game.errands, (e) => e.done)}/18`], ['tub parts', `${n(Object.values(game.parts), Boolean)}/3`], ['districts seen', `${game.seen.size}/7`]].map(([k, v]) => `<span><b>${v}</b> ${k}</span>`).join(''));
    if (before && before !== this.said.tally) { this.tally.classList.remove('grew'); void this.tally.offsetWidth; this.tally.classList.add('grew'); }
  }
  showPrompt(p) { this.prompt.hidden = !p; if (p) this.put(this.prompt, 'prompt', `<span class="key">${p.key}</span> ${p.text}`); }
  speak(who, words, colour = '#ff5a2e', seconds = 5) { this.voice.hidden = false; this.voice.innerHTML = `<b style="background:${colour}">${who}</b><span>${words}</span>`; clearTimeout(this.hush); this.hush = setTimeout(() => { this.voice.hidden = true; }, seconds * 1000); }
  toast(title, words, tone = '') { const d = document.createElement('div'); d.className = `toast ${tone}`; d.innerHTML = `<b>${title}</b><span>${words}</span>`; // 大きな知らせを上に、小さな知らせはその下に
    const bigs = this.toasts.querySelectorAll('.big'), last = bigs[bigs.length - 1];
    if (tone === 'big' || !last) this.toasts.prepend(d); else last.after(d);
    while (this.toasts.children.length > 3) this.toasts.lastChild.remove(); setTimeout(() => d.remove(), 5200); return d; }
  announce(name, line, colour) { this.place.innerHTML = `<b style="color:${colour}">${name}</b><i>${line}</i>`; this.place.classList.remove('shown'); void this.place.offsetWidth; this.place.classList.add('shown'); }
}
