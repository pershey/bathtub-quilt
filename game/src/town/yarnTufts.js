// 足元の毛糸の房。旅人のまわりだけに生え、離れた房は前方へ植え替える。速さと斜面が足元で読める。
import * as THREE from '../../vendor/three.module.min.js';
import { ShapeBag } from '../build/shapeBag.js';
import { MATTE } from '../build/vinylFinish.js';
import { DISTRICTS, PATCHES, SEATS, TOWNS } from '../land/quiltCountry.js';
import { restHeight, patchAt } from '../land/hillShapes.js';
import { nearestRoadPoint } from '../land/seamRoads.js';
import { sinkWithLand } from '../land/landSinksUnderWeight.js';
import { seeded } from './scatterPlaces.js';

const COUNT = 1300, SPAN = 170;
const wrap = (v, middle) => v + Math.round((middle - v) / SPAN) * SPAN;
const matrix = new THREE.Matrix4(), turn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), place = new THREE.Vector3(), size = new THREE.Vector3();

function tuftShape() {
  const bag = new ShapeBag('tiny');
  // 根元の太い、短い葉を 5 枚
  for (const [x, z, h, lean] of [[0, 0, 1.2, 0], [0.36, 0.1, 1, -0.55], [-0.34, 0.16, 0.95, 0.55], [0.12, -0.3, 0.8, -0.2], [-0.1, 0.34, 0.75, 0.2]]) bag.can('#ffffff', [x, h * 0.42, z], 0.02, 0.24, h, [z * 1.4, 0, lean], 4);
  return bag.geometry();
}
// 地区ごとの毛糸の色: 地の柄から浮く明るい色だけ
const YARN = {
  gingham: ['#8fdc5c', '#fff6d0', '#ffb067'], polka: ['#ff6fa6', '#ffffff', '#37c6b4'], zigzag: ['#8a70f2', '#ffe27a', '#ff8fae'], stripe: ['#36c087', '#ffffff', '#ff9e5e'],
  star: ['#7f8af2', '#ffe27a', '#ff8fd0'], splash: ['#ff8a5e', '#fff3df', '#46c7f0'], button: ['#ffd84a', '#ffffff', '#ff6f5e'],
};
const DYES = DISTRICTS.map((d) => YARN[d.id].map((c) => new THREE.Color(c)));

export class YarnTufts {
  constructor(scene, weights) {
    const rnd = seeded(53);
    this.spots = Array.from({ length: COUNT }, () => ({ x: rnd() * SPAN, z: rnd() * SPAN, tall: 0.7 + rnd() * 0.7, turn: rnd() * 6.28, dye: rnd(), fresh: true }));
    this.mesh = new THREE.InstancedMesh(tuftShape(), sinkWithLand(MATTE(), weights, true), COUNT);
    this.mesh.frustumCulled = false; this.mesh.receiveShadow = true;
    scene.add(this.mesh);
  }
  grows(x, z) {
    if (restHeight(x, z) < 2 || Math.sin(x * 0.11 + Math.sin(z * 0.07) * 2) + Math.sin(z * 0.13) < -0.5) return false;
    if (SEATS.some((s) => Math.hypot(s.x - x, s.z - z) < 31) || TOWNS.some((t) => Math.hypot(t.x - x, t.z - z) < 41)) return false;
    return nearestRoadPoint(x, z).gap > 7.5;
  }
  update(t) {
    let moved = false;
    this.spots.forEach((s, i) => {
      const x = wrap(s.x, t.x), z = wrap(s.z, t.z);
      if (x === s.x && z === s.z && !s.fresh) return;
      Object.assign(s, { x, z, fresh: false }); moved = true;
      const tall = this.grows(x, z) ? s.tall : 0;
      this.mesh.setMatrixAt(i, matrix.compose(place.set(x, restHeight(x, z) - 0.1, z), turn.setFromAxisAngle(up, s.turn), size.setScalar(tall)));
      this.mesh.setColorAt(i, DYES[PATCHES[patchAt(x, z).index].district][s.dye < 0.84 ? 0 : s.dye < 0.95 ? 1 : 2]);
    });
    if (moved) { this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor.needsUpdate = true; }
  }
}
