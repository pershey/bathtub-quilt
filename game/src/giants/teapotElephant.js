// Kettle: 鼻が注ぎ口のティーポット象
import * as THREE from '../../vendor/three.module.min.js';
import { ShapeBag } from '../build/shapeBag.js';
import { vinylPart } from '../build/vinylFinish.js';

export function buildTeapotElephant() {
  const root = new THREE.Group(), legs = [], c = '#22b8b0', light = '#8fe6dd';
  const pot = new ShapeBag();
  pot.spun(c, [[0, 9], [16, 9.5], [25, 15], [29, 25], [27, 35], [19, 43], [13, 45.5], [0, 46]], [0, 0, -4]);
  pot.ring('#fff3df', [0, 26, -4], 29, 1.5, [Math.PI / 2, 0, 0]).ring('#ff6f5e', [0, 30, -4], 28.4, 0.9, [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; pot.ball('#ffe27a', [Math.sin(a) * 28.4, 20.5, -4 + Math.cos(a) * 28.4], 2.5); }
  pot.can('#fff3df', [0, 47, -4], 14, 15, 2.6).spun('#ff6f5e', [[14, 0], [11, 5], [4, 8], [0, 8.4]], [0, 48, -4]).ball('#ffe27a', [0, 59, -4], 3.4);
  pot.tube('#ff6f5e', [[0, 38, -29], [0, 41, -42], [0, 28, -46], [0, 17, -34]], 2.6);
  pot.ball(c, [0, 33, 29], [14, 14, 12]);
  pot.tube(c, [[0, 30, 39], [0, 19, 47], [0, 19, 57], [0, 32, 62], [0, 40, 66]], 4.2, 30).ring('#fff3df', [0, 41, 66.6], 4.6, 1, [1.1, 0, 0]);
  for (const s of [-1, 1]) {
    pot.ball(c, [s * 19, 35, 24], [11, 13, 3], [0, s * 0.5, s * 0.2]).ball('#ff9fb4', [s * 19.5, 35, 26], [7.4, 9.4, 2], [0, s * 0.5, s * 0.2]);
    pot.ball('#ffffff', [s * 6.4, 37, 38.4], 3.4).ball('#3a1f4d', [s * 6.8, 37.2, 40.8], 1.8).ball('#ffffff', [s * 6.2, 38.2, 42.2], 0.6);
    pot.can('#fffdf5', [s * 6, 25.5, 41], 0.7, 1.7, 9, [-0.8, 0, s * -0.15]);
  }
  root.add(vinylPart(pot, 0.35));
  for (const [x, z] of [[-14, 12], [14, 12], [-14, -18], [14, -18]]) {
    const bag = new ShapeBag();
    bag.can(c, [0, -6, 0], 7, 7.6, 14).can('#fff3df', [0, -12.6, 0], 8, 8.2, 2.4);
    for (const t of [-4, 0, 4]) bag.ball(light, [t, -11.6, 7.4], 1.7);
    const leg = vinylPart(bag, 0.35);
    leg.position.set(x, 14, z);
    root.add(leg); legs.push(leg);
  }
  const steam = [0, 1, 2, 3].map((i) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, emissive: '#8a8a99' }));
    puff.userData.phase = i / 4; root.add(puff); return puff;
  });
  return { root, look: [0, 62.3, -4], move(time, walk, going) {
    legs.forEach((leg, i) => { leg.rotation.x = Math.sin(walk + (i === 1 || i === 2 ? Math.PI : 0)) * 0.32 * going; });
    for (const p of steam) { const t = (time * 0.16 + p.userData.phase) % 1; p.position.set(Math.sin(t * 7) * 2.4, 44 + t * 30, 68 + t * 6); p.scale.setScalar(1.6 + t * 5); p.material.opacity = 0.9 * (1 - t); }
  } };
}
