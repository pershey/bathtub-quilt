// Gumbo: 頭がガラス玉のガムボール機のフクロウ
import * as THREE from '../../vendor/three.module.min.js';
import { ShapeBag } from '../build/shapeBag.js';
import { vinylPart } from '../build/vinylFinish.js';

const GUM = ['#ffcf33', '#37c6f4', '#57cf9b', '#ff7eb6', '#8a55e8', '#ff8a3d', '#ffffff'];

export function buildGumballOwl() {
  const root = new THREE.Group(), red = '#ff4b4b';
  const body = new ShapeBag();
  body.spun(red, [[0, 0], [20, 0], [21, 3], [16, 8], [14.5, 20], [18, 27], [18, 29], [0, 29]], [0, 0, 0]);
  body.can('#fff3df', [0, 3.4, 0], 21.4, 21.4, 1.6).box('#ffcf33', [0, 15, 14], [9, 9, 3]).can('#c9c4d8', [0, 16, 16.4], 3, 3, 2, [Math.PI / 2, 0, 0]).box('#8e86a8', [0, 16, 17.8], [6.6, 1.5, 1], [0, 0, 0.5]);
  body.box('#5a2a55', [0, 8, 16.4], [7, 5, 3]);
  for (const s of [-1, 1]) {
    body.ball('#ff7a6b', [s * 17, 16, -1], [4, 11, 8], [0, 0, s * 0.22]).ball('#ff8a3d', [s * 7, 0.8, 19], [5, 2, 4.6]);
  }
  root.add(vinylPart(body, 0.35));
  const head = new THREE.Group(); head.position.y = 44;
  const gum = new ShapeBag(true);
  let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 120; i++) { const a = rnd() * 6.283, y = -13 + rnd() * 17, r = Math.sqrt(Math.max(0, 15.2 ** 2 - y * y)) * Math.sqrt(rnd()); gum.ball(GUM[i % 7], [Math.sin(a) * r, y, Math.cos(a) * r], 2.7); }
  head.add(vinylPart(gum, 0));
  const face = new ShapeBag();
  for (const s of [-1, 1]) {
    face.can('#ffffff', [s * 7.6, 3, 16.6], 7, 7, 2.6, [Math.PI / 2, 0, 0]).ring('#ffcf33', [s * 7.6, 3, 17.6], 7, 1.3).ball('#3a1f4d', [s * 6.8, 3, 18], [3.4, 3.4, 1.4]).ball('#ffffff', [s * 5.6, 4.6, 19], 1);
    face.can(red, [s * 11, 18.5, 2], 0.3, 4.6, 11, [0, 0, -s * 0.42]);
  }
  face.can('#ff8a3d', [0, -4, 19.4], 0.2, 2.8, 6.5, [2.5, 0, 0]).spun(red, [[14, 0], [12.5, 4], [5, 6.2], [0, 6.4]], [0, 13.6, 0]).ball('#ffcf33', [0, 21, 0], 2.4);
  head.add(vinylPart(face, 0.3));
  const glass = new THREE.Mesh(new THREE.SphereGeometry(18.4, 36, 24), new THREE.MeshPhongMaterial({ color: '#dff7ff', transparent: true, opacity: 0.26, shininess: 140, specular: 0xffffff, depthWrite: false }));
  glass.castShadow = true; head.add(glass);
  const shine = new ShapeBag(true); shine.ball('#ffffff', [-10.4, 10, 11.6], [1.5, 3.8, 1], [0, -0.7, 0.6]);
  head.add(vinylPart(shine, 0));
  root.add(head);
  return { root, look: [0, 66.6, 0], move(time, walk, going) { head.rotation.y = Math.sin(time * 0.5) * 0.35 * (1 - going); root.rotation.z = Math.sin(walk) * 0.09 * going; } };
}
