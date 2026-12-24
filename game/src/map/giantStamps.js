// 地図とカードで使う、ランドマークと丸い物の小さな絵（世界の形と同じ色と輪郭）
const INK = '#3a1f4d';
const shape = (c, fill, draw) => { c.beginPath(); draw(); c.fillStyle = fill; c.fill(); c.stroke(); };
const disc = (c, x, y, r, fill) => shape(c, fill, () => c.arc(x, y, r, 0, 7));
const oval = (c, x, y, a, b, fill) => shape(c, fill, () => c.ellipse(x, y, a, b, 0, 0, 7));

const DRAW = {
  waltzer(c) { oval(c, 0, 9, 13, 4, '#ffcf33'); disc(c, 10, 2, 4, '#ffcf33'); disc(c, -2, -3, 10, '#ffffff'); disc(c, -2, -3, 3, '#ff4f6d'); c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * 1.047; c.moveTo(-2, -3); c.lineTo(-2 + Math.cos(a) * 10, -3 + Math.sin(a) * 10); } c.stroke(); for (let i = 0; i < 6; i++) disc(c, -2 + Math.cos(i * 1.047 + 0.5) * 10, -3 + Math.sin(i * 1.047 + 0.5) * 10, 2, ['#ff4f6d', '#22b8b0', '#8a55e8'][i % 3]); },
  sponge(c) { shape(c, '#ff9fb4', () => c.roundRect(-11, 4, 22, 8, 2)); shape(c, '#ffffff', () => c.roundRect(-8, -3, 16, 7, 2)); shape(c, '#ff9fb4', () => c.roundRect(-5, -8, 10, 5, 2)); disc(c, 2, -10, 4, '#ffffff'); oval(c, 1, -14.5, 3, 1.8, '#ff3d58'); },
  gumbo(c) { shape(c, '#ff4b4b', () => c.roundRect(-8, 3, 16, 10, 3)); disc(c, 0, -4, 9, '#e6fbff'); for (const [x, y, f] of [[-4, 0, '#ffcf33'], [1, 1, '#37c6f4'], [5, -1, '#57cf9b']]) disc(c, x, y, 2, f); disc(c, -3.4, -5.5, 3, '#ffffff'); disc(c, 3.4, -5.5, 3, '#ffffff'); },
  ticktock(c) { c.beginPath(); c.moveTo(-2, 5); c.lineTo(-2, 14); c.moveTo(2, 5); c.lineTo(2, 14); c.stroke(); disc(c, 0, 0, 7.4, '#ff5fa8'); disc(c, 0, 0, 5, '#fff8ea'); c.beginPath(); c.moveTo(0, -3.4); c.lineTo(0, 0); c.lineTo(2.6, 1); c.stroke(); c.save(); c.lineWidth = 3.6; c.strokeStyle = '#ff5fa8'; c.beginPath(); c.moveTo(6, -3); c.quadraticCurveTo(12, -7, 7, -13); c.stroke(); c.restore(); disc(c, 8, -13, 2.6, '#ff5fa8'); },
  kettle(c) { oval(c, -2, 2, 11, 8, '#22b8b0'); oval(c, -2, -6, 6, 2.4, '#ff6f5e'); disc(c, -2, -9, 1.6, '#ffe27a'); c.save(); c.lineWidth = 3.4; c.strokeStyle = '#22b8b0'; c.beginPath(); c.moveTo(8, 1); c.quadraticCurveTo(14, 4, 14, -6); c.stroke(); c.restore(); oval(c, 6, -1, 3.4, 4.6, '#ff9fb4'); },
  boomer(c) { oval(c, 0, 4, 13, 9, '#8a55e8'); disc(c, -6, -6, 4.4, '#8a55e8'); disc(c, 6, -6, 4.4, '#8a55e8'); disc(c, -6, -6, 2.4, '#ffffff'); disc(c, 6, -6, 2.4, '#ffffff'); disc(c, 0, 5, 4.6, '#ffcf33'); disc(c, 0, 5, 1.6, '#ff4f6d'); },
};
export function stampGiant(c, id, x, y, size) {
  c.save(); c.translate(x, y); c.scale(size / 28, size / 28); c.lineWidth = 1.5; c.strokeStyle = INK; c.lineJoin = 'round'; DRAW[id](c); c.restore();
}
export function stampRound(c, def, x, y, r) {
  c.save(); c.translate(x, y); c.lineWidth = Math.max(1.5, r * 0.16); c.strokeStyle = INK; disc(c, 0, 0, r, def.colour);
  c.clip(); c.lineWidth = r * 0.22; c.strokeStyle = { melon: '#2b7d34', pudding: '#fffaf0', glitter: '#ffffff', moon: '#e8a52a', beach: '#ffffff', bowl: '#8c74e0' }[def.id];
  for (const k of [-0.5, 0.05, 0.6]) { c.beginPath(); c.arc(r * (k - 1.2), 0, r * 1.25, -1.2, 1.2); c.stroke(); }
  c.restore();
}
export function stampCanvas(size, paint) {
  const canvas = Object.assign(document.createElement('canvas'), { width: size * 2, height: size * 2 }), c = canvas.getContext('2d');
  canvas.style.width = canvas.style.height = `${size}px`; c.scale(2, 2); paint(c, size / 2, size / 2); return canvas;
}
