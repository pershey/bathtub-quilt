// Boomer: 腹がジュークボックスのヒキガエル。跳ねて進み、着地で地面を波打たせる。
import * as THREE from '../../vendor/three.module.min.js';
import { ShapeBag } from '../build/shapeBag.js';
import { vinylPart } from '../build/vinylFinish.js';

export function buildJukeboxToad() {
  const root = new THREE.Group(), v = '#8a55e8', pale = '#c7a6ff';
  const body = new ShapeBag();
  body.ball(v, [0, 19, -4], [27, 19, 27]).ball(v, [0, 33, 10], [21, 13, 15]).ball(pale, [0, 12, 10], [20, 12, 16]);
  for (const s of [-1, 1]) {
    body.ball(v, [s * 26, 9, -8], [10, 10, 18], [0, s * 0.35, 0]).ball(pale, [s * 28, 2.4, 13], [9, 2.6, 10]).ball(v, [s * 17, 8, 21], [5, 9, 5]).ball(pale, [s * 18, 1.6, 26], [6.6, 1.8, 6]);
    body.ball(v, [s * 11, 44, 12], 7.4).ball('#ffffff', [s * 11.4, 45, 16.4], 5.6).ball('#3a1f4d', [s * 11.4, 45, 20.6], [3.9, 1.8, 1.8]).ball('#ffffff', [s * 10, 47, 21.4], 0.8);
  }
  for (const [x, y, z, r, col] of [[-15, 34, -14, 4, '#ff7eb6'], [9, 37, -10, 4.6, '#ffcf33'], [19, 29, -16, 3.6, '#37c6f4'], [-4, 38, -13, 3, '#57cf9b'], [-22, 24, -18, 4, '#ff8a3d']]) body.ball(col, [x, y, z], r);
  body.tube('#5a2a55', [[-15, 32, 21.5], [0, 28.4, 25.6], [15, 32, 21.5]], 0.9, 16);
  // ジュークボックスの面
  body.can('#ffcf33', [0, 13.5, 24.4], 11, 11, 4, [Math.PI / 2, 0, 0]).can('#5a2a55', [0, 13.5, 26.4], 9.4, 9.4, 1.4, [Math.PI / 2, 0, 0]).can('#ff4f6d', [0, 13.5, 27.2], 3.6, 3.6, 1, [Math.PI / 2, 0, 0]);
  for (const r of [5.4, 7.4]) body.ring('#8a6aa8', [0, 13.5, 27.2], r, 0.3);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) body.can(['#ff4f6d', '#37c6f4', '#57cf9b'][i], [s * 14.5, 8 + i * 5, 22.4], 1.7, 1.7, 3, [Math.PI / 2, 0, 0]);
  root.add(vinylPart(body, 0.35));
  const notes = [0, 1, 2].map((i) => {
    const bag = new ShapeBag(true); bag.ball(['#ff4f6d', '#ffcf33', '#37c6f4'][i], [0, 0, 0], [2.2, 1.7, 1]).can('#ffffff', [1.8, 4, 0], 0.4, 0.4, 8).box('#ffffff', [3.6, 7.6, 0], [4, 1.6, 0.6], [0, 0, -0.4]);
    const n = vinylPart(bag, 0.25); n.userData.phase = i / 3; root.add(n); return n;
  });
  return { root, hops: true, look: [0, 45.5, 6], move(time) {
    const beat = 1 + Math.max(0, Math.sin(time * 7)) * 0.012; root.scale.set(beat, 2 - beat, beat);
    for (const n of notes) { const t = (time * 0.2 + n.userData.phase) % 1; n.position.set(-22 + n.userData.phase * 56 + Math.sin(t * 9) * 3, 50 + t * 20, 6); n.scale.setScalar(Math.sin(t * Math.PI) * 1.3 + 0.01); }
  } };
}
