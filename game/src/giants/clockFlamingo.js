// Ticktock: 胴が時計のフラミンゴ。いちばん軽くて速い。
import * as THREE from '../../vendor/three.module.min.js';
import { ShapeBag } from '../build/shapeBag.js';
import { vinylPart } from '../build/vinylFinish.js';

export function buildClockFlamingo() {
  const root = new THREE.Group(), legs = [], pink = '#ff5fa8';
  const bird = new ShapeBag();
  bird.can(pink, [0, 41, 0], 15, 15, 11, [Math.PI / 2, 0, 0]).ring('#ffffff', [0, 41, 5.6], 14.2, 1.4).ring('#ffffff', [0, 41, -5.6], 14.2, 1.4);
  for (const s of [-1, 1]) {
    bird.can('#fff8ea', [0, 41, s * 5.7], 13, 13, 0.8, [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; bird.box(i % 3 ? '#ff9fb4' : '#3a1f4d', [Math.sin(a) * 10.8, 41 + Math.cos(a) * 10.8, s * 6.2], [1.1, i % 3 ? 1.8 : 3, 0.5], [0, 0, -a]); }
  }
  for (const [dy, len, col] of [[6, 14, '#ff8fc4'], [0, 17, pink], [-6, 13, '#ff3d90']]) bird.ball(col, [-15 - len * 0.3, 41 + dy, 0], [len * 0.62, 3.4, 4.6], [0, 0, dy * -0.05]);
  bird.tube(pink, [[13, 46, 0], [23, 52, 0], [22, 63, 0], [14, 69, 0], [18, 78, 0], [25, 77, 0]], 2.9, 40);
  bird.ball(pink, [25, 77, 0], [5.4, 4.8, 4.6]).tube('#fff8ea', [[29, 77, 0], [34, 75.4, 0], [35.5, 71, 0]], 1.9, 10).ball('#3a1f4d', [35.8, 70, 0], [1.9, 2.5, 1.9]);
  for (const s of [-1, 1]) bird.ball('#ffffff', [26.4, 78.6, s * 3.9], 1.7).ball('#3a1f4d', [26.9, 78.7, s * 5], 0.9);
  bird.can('#ffe27a', [24, 82.4, 0], 0.4, 3.4, 5.4).ball('#ff4b4b', [24, 85.6, 0], 1.2);
  root.add(vinylPart(bird, 0.3));
  const hands = [[9.4, 1.3, 1], [6.6, 1.7, 12]].map(([len, w, slow]) => {
    const pair = new THREE.Group(), bag = new ShapeBag();
    bag.box('#3a1f4d', [0, len / 2, 6.7], [w, len, 0.6]).ball('#ff4b4b', [0, 0, 6.8], 1.5);
    pair.add(vinylPart(bag, 0.1)); pair.position.y = 41; pair.userData.slow = slow;
    root.add(pair); return pair;
  });
  for (const s of [-1, 1]) {
    const bag = new ShapeBag();
    bag.tube('#ff8a3d', [[0, 0, 0], [-2, -14, 0], [0, -28, 0]], 1.25, 12).ball('#ff8a3d', [-2, -14, 0], 2).ball('#ff8a3d', [2.6, -28.2, 0], [5, 1.1, 3.4]);
    const leg = vinylPart(bag, 0.25); leg.position.set(0, 28.5, s * 5); root.add(leg); legs.push(leg);
  }
  // 顔は +x を向く形で作ったので、進む向き（+z）へ回す
  const turned = new THREE.Group(); root.rotation.y = -Math.PI / 2; turned.add(root);
  return { root: turned, look: [0, 57, 0], move(time, walk, going) {
    legs.forEach((leg, i) => { leg.rotation.z = Math.sin(walk + i * Math.PI) * 0.5 * going; });
    for (const h of hands) h.rotation.z = -(time * 0.6 + 3.6) / h.userData.slow;
  } };
}
