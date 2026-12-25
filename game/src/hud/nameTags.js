// 遠くのランドマークに名前・重さ・距離の札を付ける。近いほど大きい。
import * as THREE from '../../vendor/three.module.min.js';
import { stampRound } from '../map/giantStamps.js';
import { screenScale } from './screenScale.js';

const v = new THREE.Vector3();
export function drawNameTags(c, game, camera, sinkTape, goalPin) {
  const t = game.traveller, tags = [];
  const put = (x, y, z, draw, wide = false) => { v.set(x, y, z).project(camera); if (v.z < 1 && Math.abs(v.x) < 0.97 && Math.abs(v.y) < 0.95) tags.push({ sx: (v.x + 1) * innerWidth / 2, sy: (1 - v.y) * innerHeight / 2, far: v.z, draw, wide }); };
  for (const g of game.giants) {
    const d = Math.hypot(g.x - t.x, g.z - t.z); if (d < 34 || game.aboard === g) continue;
    put(g.x, g.group.position.y + g.def.top + 9, g.z, (x, y) => pill(c, x, y, g.met ? `${g.def.name}  ${g.def.tons} t` : 'asleep', `${g.walking ? 'walking' : `${Math.round(d)} m`}`, g.met ? g.def.colour : '#cfc8dc', Math.max(13, 19 - d / 70) * screenScale.k), true);
  }
  // 丸い物の目印。近くて見えている物には付けない
  for (const b of game.things) { const d = Math.hypot(b.x - t.x, b.z - t.z); if (b.home || d > 420 || d < 110) continue; put(b.x, b.mesh.position.y + b.def.r + 5, b.z, (x, y) => { stampRound(c, b.def, x, y, 11); }); }
  if (sinkTape) put(sinkTape.x, sinkTape.y, sinkTape.z, (x, y) => { const k = screenScale.k; x -= 62 * k; overTape(c, x, y - 12 * k, sinkTape.words, 25 * k); if (game.clock - sinkTape.satAt < 6) overTape(c, x, y - 40 * k, 'PLONK!', 40 * k, '#ffe27a'); });
  if (goalPin) put(goalPin.x, goalPin.y, goalPin.z, (x, y) => pill(c, x + 122 * screenScale.k, y + 30 * screenScale.k, goalPin.words, `${Math.round(goalPin.far)} m`, '#ff2f6d', 17 * screenScale.k));
  else if (game.goal) put(game.goal.x, game.land.surface(game.goal.x, game.goal.z) + 12, game.goal.z, (x, y) => { const s = 9 + Math.sin(game.clock * 5) * 2; c.beginPath(); c.moveTo(x, y + s * 1.5); c.lineTo(x - s, y); c.lineTo(x + s, y); c.closePath(); c.fillStyle = '#ff2f6d'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#ffffff'; c.stroke(); });
  for (const s of game.folk.signs) { const d = Math.hypot(s.x - t.x, s.z - t.z); if (d < 130 && !s.done) put(s.x, game.land.surface(s.x, s.z) + 4.4, s.z, (x, y) => { c.beginPath(); c.arc(x, y, 12, 0, 7); c.fillStyle = s.taken ? '#ffffff' : '#ffd23f'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#3a1f4d'; c.stroke(); c.fillStyle = '#3a1f4d'; c.font = '900 16px "Trebuchet MS"'; c.textAlign = 'center'; c.fillText(s.taken ? '…' : '!', x, y + 6); }); }
  // 左上の任務と右上の地図の下には出さない
  const k = screenScale.k, clear = (q) => q.sy > 178 * k || (q.sx > (q.wide ? 435 : 350) * k && q.sx < innerWidth - 330 * k);
  // 名札どうしが重なる時は、近い方だけを出す
  const shown = [], bodies = game.giants.map((g) => outlineOnScreen(g, camera)).filter(Boolean);
  const hidden = (q) => bodies.some((b) => b.far < q.far - 1e-5 && Math.abs(b.x - q.sx) < b.wide + 60 * k && q.sy > b.top && q.sy < b.foot);
  for (const q of tags.filter(clear).sort((a, b) => a.far - b.far)) {
    if (q.wide && hidden(q)) continue;
    if (q.wide && shown.some((o) => o.wide && Math.abs(o.sx - q.sx) < 185 * k && Math.abs(o.sy - q.sy) < 32 * k)) continue;
    shown.push(q);
  }
  shown.reverse().forEach((q) => q.draw(q.sx, q.sy));
}
// 手前のランドマークの、画面での大きさ。顔の上に奥の名札を重ねないために使う
function outlineOnScreen(g, camera) {
  const y = g.group.position.y, tall = g.def.top;
  v.set(g.x, y + tall / 2, g.z).project(camera); if (v.z >= 1 || Math.abs(v.x) > 1.4) return null;
  const x = (v.x + 1) * innerWidth / 2, far = v.z;
  v.set(g.x, y + tall, g.z).project(camera); const top = (1 - v.y) * innerHeight / 2;
  v.set(g.x, y, g.z).project(camera); const foot = (1 - v.y) * innerHeight / 2;
  return { x, far, top, foot, wide: ((foot - top) * g.def.body) / tall };
}
// 巻き尺の上に書く、縁取りだけの数字
function overTape(c, x, y, words, size, colour = '#ffffff') {
  c.font = `900 ${size}px "Arial Rounded MT Bold","Trebuchet MS",sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round';
  c.lineWidth = size * 0.36; c.strokeStyle = '#3a1f4d'; c.strokeText(words, x, y); c.fillStyle = colour; c.fillText(words, x, y);
}
function pill(c, x, y, title, sub, colour, size) {
  c.font = `900 ${size}px "Arial Rounded MT Bold","Trebuchet MS",sans-serif`; const w1 = c.measureText(title).width; c.font = `700 ${size * 0.86}px "Trebuchet MS",sans-serif`; const w2 = c.measureText(sub).width;
  const pad = size * 0.55, w = w1 + w2 + pad * 3.4, h = size * 1.75;
  c.beginPath(); c.roundRect(x - w / 2, y - h, w, h, h / 2); c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#3a1f4d'; c.stroke();
  c.beginPath(); c.arc(x - w / 2 + pad * 1.2, y - h / 2, size * 0.36, 0, 7); c.fillStyle = colour; c.fill(); c.lineWidth = 2; c.stroke();
  c.textAlign = 'left'; c.fillStyle = '#3a1f4d'; c.font = `900 ${size}px "Arial Rounded MT Bold","Trebuchet MS",sans-serif`; c.fillText(title, x - w / 2 + pad * 2.1, y - h / 2 + size * 0.36);
  c.fillStyle = '#d6246a'; c.font = `700 ${size * 0.86}px "Trebuchet MS",sans-serif`; c.fillText(sub, x - w / 2 + pad * 2.7 + w1, y - h / 2 + size * 0.33);
}
