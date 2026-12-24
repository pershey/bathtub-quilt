// Madam Sponge: 三段ケーキのめんどり
import * as THREE from '../../vendor/three.module.min.js';
import { ShapeBag } from '../build/shapeBag.js';
import { vinylPart } from '../build/vinylFinish.js';

export function buildCakeHen() {
  const root = new THREE.Group(), legs = [];
  const hen = new ShapeBag();
  const tier = (y, r, h, sponge) => {
    hen.can(sponge, [0, y + h / 2, -3], r, r, h).can('#fffaf4', [0, y + h, -3], r + 0.8, r + 0.8, 2.4);
    const drips = Math.round(r * 1.1);
    for (let i = 0; i < drips; i++) { const a = (i / drips) * Math.PI * 2; hen.ball('#fffaf4', [Math.sin(a) * (r + 0.3), y + h - 1.4 - (i % 3) * 1.1, -3 + Math.cos(a) * (r + 0.3)], [1.7, 2.6, 1.7]); }
  };
  tier(10, 20, 12, '#ff9fb4'); tier(23, 15, 9, '#ffd9a0'); tier(33, 10, 7, '#ff9fb4');
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2; hen.ball('#ff3d58', [Math.sin(a) * 17.4, 25.4, -3 + Math.cos(a) * 17.4], [2.2, 2.6, 2.2]); }
  hen.ball('#fffaf4', [0, 41, 9], [6.6, 9, 7]).ball('#fffaf4', [0, 50, 12], [7.6, 7, 7.4]);
  for (const [y, z, r] of [[58, 9, 2.8], [59, 13, 3.4], [57, 17, 2.6]]) hen.ball('#ff3d58', [0, y, z], [1.6, r, r]);
  hen.can('#ffb52e', [0, 49.4, 21], 0.2, 2.6, 6.4, [Math.PI / 2, 0, 0]).ball('#ff3d58', [0, 44.6, 19], [1.5, 3, 1.7]);
  for (const s of [-1, 1]) {
    hen.ball('#ffffff', [s * 5.6, 52, 16], 2.1).ball('#3a1f4d', [s * 6.2, 52, 17.4], 1.2).ball('#ffb3c4', [s * 6.4, 48.6, 15.4], [1.6, 1.2, 1]);
    hen.ball('#fffaf4', [s * 20.6, 19, -2], [3.6, 7, 11], [0.3, 0, 0]).ball('#ffd3de', [s * 22.6, 17.4, -5], [2.2, 4.4, 7], [0.3, 0, 0]);
  }
  for (let i = -2; i <= 2; i++) hen.ball(i % 2 ? '#ff9fb4' : '#fffaf4', [i * 4.4, 31 - Math.abs(i) * 2, -25], [2.6, 11, 4], [-0.5, 0, i * -0.2]);
  root.add(vinylPart(hen, 0.3));
  for (const s of [-1, 1]) {
    const bag = new ShapeBag();
    bag.can('#ffb52e', [0, -5, 0], 1.5, 1.5, 10);
    for (const t of [-1, 0, 1]) bag.ball('#ffb52e', [t * 2.6, -9.6, 3], [1.2, 1, 4.2], [0, t * 0.5, 0]);
    const leg = vinylPart(bag, 0.25); leg.position.set(s * 8, 10.5, 0); root.add(leg); legs.push(leg);
  }
  const candle = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd34d' }));
  const stick = new ShapeBag(true); stick.can('#37c6f4', [0, 45, -6], 0.9, 0.9, 7).can('#ffffff', [0, 46, -6], 1, 1, 1.4);
  root.add(vinylPart(stick, 0.2), candle);
  return { root, look: [0, 41.4, -9], move(time, walk, going) {
    legs.forEach((leg, i) => { leg.rotation.x = Math.sin(walk + i * Math.PI) * 0.6 * going; });
    root.rotation.z = Math.sin(walk) * 0.05 * going;
    candle.position.set(0, 50.5, -6); candle.scale.set(1, 1.7 + Math.sin(time * 11) * 0.25, 1);
  } };
}
