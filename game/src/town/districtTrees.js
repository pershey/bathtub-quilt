// 地区ごとに形の違う木と、足元の小さな花。すべて地面と一緒に沈む。
import * as THREE from '../../vendor/three.module.min.js';
import { ShapeBag } from '../build/shapeBag.js';
import { MATTE } from '../build/vinylFinish.js';
import { DISTRICTS } from '../land/quiltCountry.js';
import { sinkWithLand, sunkShadow } from '../land/landSinksUnderWeight.js';
import { scatter } from './scatterPlaces.js';

const TREES = {
  gingham(b) { b.can('#c97a4a', [0, 3, 0], 0.45, 0.6, 6).ball('#ff7a35', [0, 8.4, 0], [3.6, 3.9, 3.6]).ball('#ffa861', [-1, 9.6, 1.2], [2, 2, 2]).ball('#3fae62', [0, 12.2, 0], [1.2, 0.5, 0.7]); },
  polka(b) { b.can('#ffffff', [0, 4, 0], 0.4, 0.5, 8); for (const [y, r, c] of [[5, 3.4, '#1fae9f'], [8.6, 2.7, '#37c6b4'], [11.4, 1.9, '#7be0d2']]) b.ball(c, [0, y, 0], [r, r * 0.86, r]); },
  zigzag(b) { b.can('#7a5bd0', [0, 1.4, 0], 0.5, 0.6, 3); for (const [y, r, c] of [[4, 3.6, '#ff6b93'], [7, 2.9, '#ff8fae'], [9.8, 2.1, '#ffb3c8'], [12.2, 1.3, '#ffffff']]) b.can(c, [0, y, 0], 0.2, r, 3.6, [0, y, 0], 5); },
  stripe(b) { b.can('#fff3df', [0, 2, 0], 0.4, 0.4, 5); for (let i = 0; i < 6; i++) b.can(i % 2 ? '#ffffff' : '#ff7f4f', [0, 4.6 + i * 1.5, 0], 2 - i * 0.14, 2.1 - i * 0.12, 1.5); b.ball('#ff7f4f', [0, 13.2, 0], [1.3, 1, 1.3]); },
  star(b) { b.can('#fff3df', [0, 5, 0], 0.3, 0.45, 10); b.ball('#ff8fd0', [0, 10.8, 0], 1.7); for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; b.can('#ff8fd0', [Math.sin(a) * 2.6, 10.8 + Math.cos(a) * 2.6, 0], 0.05, 1.25, 3.2, [0, 0, -a]); } b.ball('#8a93f0', [0, 1, 0], [2, 1.4, 2]); },
  splash(b) { b.can('#fff3df', [0, 4, 0], 0.25, 0.3, 8); for (let i = 0; i < 10; i++) b.add(new THREE.SphereGeometry(5, 3, 5, (i / 10) * 6.283, 0.6284, 0, 1.15), i % 2 ? '#ffffff' : '#2fb4e8', [0, 4.6, 0], [0, 0, 0], [1, 0.8, 1]); b.ball('#ffcf33', [0, 8.8, 0], 0.5); },
  button(b) { b.can('#fff3df', [0, 3, 0], 0.4, 0.5, 6).ball('#ffd84a', [0, 8, 0], [3, 3, 3]).ball('#ff6f5e', [0, 10.6, 0], 1); },
};
const FLOWERS = {
  gingham: ['#ff4f6d', '#ffffff'], polka: ['#ffffff', '#ffd23f'], zigzag: ['#ffe27a', '#ff7a9e'], stripe: ['#ff9e5e', '#ffffff'], star: ['#ffe27a', '#8fe6ff'], splash: ['#37c6f4', '#ffffff'], button: ['#ffd84a', '#ffffff'],
};

function plant(scene, weights, geometry, spots, scale, shadow) {
  const mesh = new THREE.InstancedMesh(geometry, sinkWithLand(MATTE(), weights, true, shadow), spots.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  spots.forEach((s, i) => mesh.setMatrixAt(i, m.compose(new THREE.Vector3(s.x, s.y - 0.3, s.z), q.setFromAxisAngle(up, s.turn), new THREE.Vector3().setScalar(s.size * scale))));
  mesh.castShadow = shadow; mesh.frustumCulled = false;
  if (shadow) mesh.customDepthMaterial = sunkShadow(weights, true);
  scene.add(mesh);
}

export function plantTrees(scene, weights) {
  const spots = scatter(560, 31, { gap: 9 }), petals = scatter(2300, 97, { road: 7 });
  for (const d of DISTRICTS) {
    const tree = new ShapeBag(true); TREES[d.id](tree);
    plant(scene, weights, tree.geometry(), spots.filter((s) => s.id === d.id), 1.05, true);
    const flower = new ShapeBag('tiny'), [a, b] = FLOWERS[d.id];
    flower.can('#3fae62', [0, 0.6, 0], 0.09, 0.09, 1.2, [0, 0, 0], 5);
    for (let i = 0; i < 5; i++) flower.ball(a, [Math.sin(i * 1.2566) * 0.42, 1.3, Math.cos(i * 1.2566) * 0.42], [0.34, 0.16, 0.34]);
    flower.ball(b, [0, 1.36, 0], [0.28, 0.2, 0.28]);
    plant(scene, weights, flower.geometry(), petals.filter((s) => s.id === d.id), 1, false);
  }
  return spots;
}
