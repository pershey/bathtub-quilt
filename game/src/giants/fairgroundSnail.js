// Waltzer: 観覧車を殻にしたカタツムリ
import * as THREE from '../../vendor/three.module.min.js';
import { ShapeBag } from '../build/shapeBag.js';
import { vinylPart } from '../build/vinylFinish.js';

const GONDOLAS = ['#ff4f6d', '#22b8b0', '#ffffff', '#8a55e8', '#ff8a3d', '#37c6f4', '#ff7eb6', '#57cf9b', '#ff4f6d', '#22b8b0', '#ffffff', '#8a55e8'];

export function buildFairgroundSnail() {
  const root = new THREE.Group();
  const foot = new ShapeBag();
  foot.ball('#ffcf33', [0, 6, -4], [15, 8, 34]).ball('#ffe28a', [0, 3, -2], [18, 4, 38]);
  foot.tube('#ffcf33', [[0, 7, 22], [0, 14, 33], [0, 25, 36]], 8.5).ball('#ffcf33', [0, 28, 37], [10, 9, 10]);
  foot.ball('#ff9fb4', [-7, 26, 43], [2.6, 1.8, 1.6]).ball('#ff9fb4', [7, 26, 43], [2.6, 1.8, 1.6]);
  foot.tube('#5a2a55', [[-3.6, 24.4, 46], [0, 23, 47], [3.6, 24.4, 46]], 0.7, 8);
  for (const s of [-1, 1]) {
    foot.tube('#ffcf33', [[s * 4, 34, 38], [s * 6, 42, 41], [s * 7, 47, 42]], 1.7);
    foot.ball('#ffffff', [s * 7, 49.5, 42.6], 4.2).ball('#3a1f4d', [s * 7.2, 49.8, 45.4], 2.1).ball('#ffffff', [s * 6.4, 50.8, 47], 0.7);
  }
  for (const s of [-1, 1]) for (const f of [-1, 1]) foot.tube('#ff6f5e', [[s * 13, 6, -6 + f * 17], [s * 8.5, 40, -6]], 1.6, 6);
  foot.box('#ff6f5e', [0, 13, -6], [16, 5, 18]).box('#fff3df', [0, 16.5, -6], [18, 2, 20]);
  root.add(vinylPart(foot, 0.35));

  const wheel = new THREE.Group();
  wheel.position.set(0, 43, -6);
  const rim = new ShapeBag();
  for (const s of [-1, 1]) {
    rim.ring('#ffffff', [s * 6, 0, 0], 27, 1.3, [0, Math.PI / 2, 0]).ring('#ff6f5e', [s * 6, 0, 0], 17, 0.9, [0, Math.PI / 2, 0]);
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; rim.tube(i % 2 ? '#ffffff' : '#ff9fb4', [[s * 6, 0, 0], [s * 6, Math.sin(a) * 27, Math.cos(a) * 27]], 0.65, 2); }
  }
  rim.can('#ff4f6d', [0, 0, 0], 5, 5, 17, [0, 0, Math.PI / 2]).ball('#ffe27a', [-9, 0, 0], 3).ball('#ffe27a', [9, 0, 0], 3);
  wheel.add(vinylPart(rim, 0.3));
  const cars = GONDOLAS.map((colour, i) => {
    const bag = new ShapeBag(true);
    bag.can(colour, [0, -5, 0], 3.6, 2.8, 4.4).can('#fff3df', [0, -0.6, 0], 0.4, 4.4, 2.6).can('#fff3df', [0, -2.8, 0], 0.3, 0.3, 4);
    const car = vinylPart(bag, 0.25), a = (i * Math.PI) / 6;
    car.position.set(0, Math.sin(a) * 27, Math.cos(a) * 27);
    wheel.add(car);
    return car;
  });
  root.add(wheel);
  return { root, look: [0, 36.6, 36], move(time, walk) { wheel.rotation.x = time * 0.14 + walk * 0.5; for (const c of cars) c.rotation.x = -wheel.rotation.x; } };
}
