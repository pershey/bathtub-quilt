// 主人公 Pim: だいだい色のもこもこ上着とボンボン帽子
import * as THREE from '../../vendor/three.module.min.js';
import { ShapeBag } from '../build/shapeBag.js';
import { vinylPart } from '../build/vinylFinish.js';

export function buildPim() {
  const root = new THREE.Group();
  const trunk = new ShapeBag();
  trunk.ball('#ff5a2e', [0, 1.02, 0], [0.55, 0.32, 0.46]).ball('#ff6d3a', [0, 1.36, 0], [0.52, 0.28, 0.43]).ball('#ff5a2e', [0, 1.64, 0], [0.42, 0.22, 0.36]);
  trunk.ball('#ffd9b8', [0, 2.22, 0.02], [0.47, 0.45, 0.44]).ball('#ff9d8a', [-0.27, 2.12, 0.36], [0.1, 0.07, 0.05]).ball('#ff9d8a', [0.27, 2.12, 0.36], [0.1, 0.07, 0.05]);
  trunk.ball('#3a1f4d', [-0.16, 2.26, 0.43], [0.06, 0.09, 0.04]).ball('#3a1f4d', [0.16, 2.26, 0.43], [0.06, 0.09, 0.04]).ball('#ffb894', [0, 2.17, 0.47], 0.06);
  trunk.spun('#22c1b4', [[0.5, 0], [0.5, 0.22], [0.42, 0.42], [0.2, 0.58], [0, 0.6]], [0, 2.34, 0]).ring('#fff8ea', [0, 2.42, 0], 0.48, 0.11, [Math.PI / 2, 0, 0]).ball('#fff8ea', [0, 3.06, 0], 0.22);
  trunk.ring('#ffd23f', [0, 1.84, 0], 0.34, 0.12, [Math.PI / 2, 0, 0]).box('#ffd23f', [-0.2, 1.72, -0.55], [0.22, 0.14, 0.7], [0.4, 0.2, 0]);
  root.add(vinylPart(trunk, 0.035));
  const limb = (colour, end, x, y, len) => {
    const bag = new ShapeBag();
    bag.can(colour, [0, -len / 2, 0], 0.17, 0.15, len).ball(end, [0, -len, 0.04], [0.19, 0.15, 0.24]);
    const g = vinylPart(bag, 0.03); g.position.set(x, y, 0); root.add(g); return g;
  };
  const arms = [limb('#ff6d3a', '#ffd23f', -0.52, 1.56, 0.62), limb('#ff6d3a', '#ffd23f', 0.52, 1.56, 0.62)];
  const legs = [limb('#3d4db5', '#ffffff', -0.22, 0.84, 0.7), limb('#3d4db5', '#ffffff', 0.22, 0.84, 0.7)];
  // ラッパ（ランドマークを呼ぶ）
  const hornBag = new ShapeBag();
  hornBag.can('#ffd23f', [0, 0, 0.3], 0.34, 0.08, 0.7, [Math.PI / 2, 0, 0]).ring('#ff4b4b', [0, 0, 0.65], 0.34, 0.05);
  const horn = vinylPart(hornBag, 0.03); horn.position.set(0, 2.1, 0.55); horn.visible = false; root.add(horn);
  return {
    root, horn,
    stride(phase, amount) {
      legs[0].rotation.x = Math.sin(phase) * amount; legs[1].rotation.x = -Math.sin(phase) * amount;
      arms[0].rotation.set(-Math.sin(phase) * amount, 0, -0.35); arms[1].rotation.set(Math.sin(phase) * amount, 0, 0.35);
    },
    sit(lean) { legs.forEach((l) => { l.rotation.x = -1.4; }); arms[0].rotation.set(-1.25, 0, -0.5 - lean * 0.4); arms[1].rotation.set(-1.25, 0, 0.5 - lean * 0.4); },
    cheer(time) { arms[0].rotation.set(0, 0, -2.6 + Math.sin(time * 9) * 0.25); arms[1].rotation.set(0, 0, 2.6 - Math.sin(time * 9) * 0.25); },
  };
}
