// 車輪つきのバスタブ。栓・ばね・シャワーカーテンの帆で輪郭が変わる。
import * as THREE from '../../vendor/three.module.min.js';
import { ShapeBag } from '../build/shapeBag.js';
import { vinylPart, VINYL } from '../build/vinylFinish.js';

// 広い国の中で主役が読めるよう、浴槽と Pim を少し大きく見せる倍率（当たりや速さは変えない）
export const BIG = 1.28;

function shell() {
  // 楕円の浴槽: 外側と内側をひと続きの断面で回す
  const g = new THREE.LatheGeometry([[0, 0.55], [0.8, 0.58], [1.12, 0.85], [1.28, 1.35], [1.36, 1.72], [1.46, 1.8], [1.46, 1.9], [1.34, 1.92], [1.2, 1.8], [1.08, 1.2], [0.8, 0.86], [0, 0.82]].map(([r, y]) => new THREE.Vector2(r, y)), 40);
  g.scale(1, 1, 1.75);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z > 0) p.setY(i, p.getY(i) + Math.max(0, p.getY(i) - 1) * (z / 2.5) ** 2 * 0.45); }
  g.computeVertexNormals();
  return g;
}

export function buildBathtub() {
  const root = new THREE.Group(), hull = new THREE.Group(); root.add(hull);
  const tub = new ShapeBag();
  tub.add(shell(), '#fffaf2').ring('#ff4f6d', [0, 1.34, 0], 1.31, 0.075, [Math.PI / 2, 0, 0]);
  tub.parts.at(-1).g.scale(1, 1, 1.75);
  tub.tube('#ffc62e', [[0, 1.85, 2.3], [0, 2.7, 2.35], [0, 2.95, 2.75], [0, 2.6, 3.05]], 0.15, 16).ball('#ff4f6d', [-0.5, 2.15, 2.3], 0.2).ball('#37a6f4', [0.5, 2.15, 2.3], 0.2).can('#ffc62e', [0, 2.1, 2.3], 0.1, 0.1, 1, [0, 0, Math.PI / 2]);
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26); tub.ball(i % 4 ? '#ffffff' : '#c9f2ff', [Math.sin(a) * r * 1.02, 1.76 + (i % 3) * 0.12, Math.cos(a) * r * 1.8], 0.27 + (i % 5) * 0.05); }
  tub.ball('#ffd23f', [0.55, 2.12, 1.25], [0.26, 0.22, 0.32]).ball('#ffd23f', [0.55, 2.4, 1.42], 0.17).can('#ff8a3d', [0.55, 2.38, 1.62], 0.01, 0.07, 0.16, [Math.PI / 2, 0, 0]);
  hull.add(vinylPart(tub, 0.045));

  const wheels = [];
  for (const [x, z] of [[-1.42, 1.45], [1.42, 1.45], [-1.42, -1.45], [1.42, -1.45]]) {
    const bag = new ShapeBag();
    bag.ring('#ff7eb6', [0, 0, 0], 0.5, 0.27, [0, Math.PI / 2, 0]).ring('#ffe9c9', [0, 0, 0], 0.5, 0.262, [0, Math.PI / 2, 0]).can('#ffc62e', [0, 0, 0], 0.22, 0.22, 0.5, [0, 0, Math.PI / 2]);
    for (let i = 0; i < 9; i++) { const a = i * 0.7; bag.box(['#ffffff', '#ffcf33', '#37c6f4'][i % 3], [Math.sign(x) * 0.27, Math.sin(a) * 0.5, Math.cos(a) * 0.5], [0.06, 0.07, 0.18], [a, 0, 0]); }
    const w = vinylPart(bag, 0.04); w.position.set(x, 0.72, z); root.add(w); wheels.push(w);
  }
  const springs = new ShapeBag();
  for (const [x, z] of [[-1.2, 1.45], [1.2, 1.45], [-1.2, -1.45], [1.2, -1.45]]) for (let i = 0; i < 4; i++) springs.ring('#8a55e8', [x, 0.62 + i * 0.2, z], 0.26, 0.055, [Math.PI / 2, 0, 0]);
  const springPart = vinylPart(springs, 0.03); root.add(springPart);

  const floats = new ShapeBag();
  for (const s of [-1, 1]) floats.ball('#37c6f4', [s * 1.62, 1.15, 0], [0.42, 0.42, 2.3]).ring('#ffffff', [s * 1.62, 1.15, 1], 0.4, 0.08).ring('#ffffff', [s * 1.62, 1.15, -1], 0.4, 0.08);
  const floatPart = vinylPart(floats, 0.04); hull.add(floatPart);

  const mast = new THREE.Group();
  const pole = new ShapeBag();
  // シャワーの手すりのように両脇で支え、Pim の後ろ姿を隠さない
  for (const s of [-1, 1]) pole.can('#ffc62e', [s * 1.75, 4.1, -1.2], 0.07, 0.09, 4.9).ball('#ff4f6d', [s * 1.75, 6.65, -1.2], 0.19);
  pole.can('#ffc62e', [0, 6.5, -1.2], 0.07, 0.07, 3.6, [0, 0, Math.PI / 2]);
  mast.add(vinylPart(pole, 0.03));
  const cloth = new THREE.PlaneGeometry(3.4, 2, 18, 8), tint = new THREE.Color(), colours = [];
  for (let i = 0; i < cloth.attributes.position.count; i++) colours.push(...tint.set(Math.floor((cloth.attributes.position.getX(i) + 1.8) / 0.6) % 2 ? '#ffffff' : '#ff4f6d').toArray());
  cloth.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  const sail = new THREE.Mesh(cloth, VINYL.clone()); sail.material.side = THREE.DoubleSide; sail.position.set(0, 5.45, -1.2); sail.castShadow = true;
  mast.add(sail); hull.add(mast);

  return {
    root, hull, wheels,
    showParts({ plug, springs: s, curtain }) { floatPart.visible = !!plug; springPart.visible = !!s; mast.visible = !!curtain; },
    animate(roll, steer, speed, time) {
      wheels.forEach((w, i) => { w.rotation.set(roll, i < 2 ? steer * 0.45 : 0, 0, 'YXZ'); });
      const p = cloth.attributes.position, belly = Math.min(1.2, 0.35 + speed * 0.03);
      for (let i = 0; i < p.count; i++) p.setZ(i, (1 - (p.getX(i) / 1.8) ** 2) * belly + Math.sin(time * 6 + p.getY(i) * 2) * 0.05);
      p.needsUpdate = true;
    },
  };
}
