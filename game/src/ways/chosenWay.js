// 選んだ行き方を地面の上に点々で示し、着いたら予想と実際を比べる
import * as THREE from '../../vendor/three.module.min.js';
import { sinkWithLand } from '../land/landSinksUnderWeight.js';
import { restHeight } from '../land/hillShapes.js';

const MAX = 260;
export class ChosenWay {
  constructor(scene, weights) {
    const shape = new THREE.Shape(); shape.moveTo(0, 2.6); shape.lineTo(1.9, -0.2); shape.lineTo(1.9, -1.9); shape.lineTo(0, 0.7); shape.lineTo(-1.9, -1.9); shape.lineTo(-1.9, -0.2);
    const g = new THREE.ShapeGeometry(shape); g.rotateX(-Math.PI / 2); g.rotateY(Math.PI);
    this.mesh = new THREE.InstancedMesh(g, sinkWithLand(new THREE.MeshBasicMaterial({ color: '#ff2f6d', side: THREE.DoubleSide }), weights, true, true), MAX); // カメラのすぐ前では小さくする
    this.mesh.count = 0; this.mesh.frustumCulled = false; this.way = null; scene.add(this.mesh);
  }
  // 選ぶ前から、いちばん速い行き方を地面に出しておく。色は札の番号の色
  suggest(ways) {
    const swift = ways.find((w) => w.quickest);
    if (!swift) { this.mesh.count = 0; return; }
    this.tint(swift);
    this.lay(swift.points);
  }
  tint(way) { this.mesh.material.color.set(['#ff2f6d', '#1787e0', '#7a35d9'][way.key - 1]); }
  take(way, goal) { this.tint(way); this.way = way; this.goal = goal; this.spent = 0; this.lay(way.points); }
  clear() { this.way = null; this.mesh.count = 0; }
  lay(points) {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), n = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), spin = new THREE.Quaternion();
    let left = 6, count = 0;
    for (let i = 1; i < points.length && count < MAX; i++) {
      const [ax, az] = points[i - 1], [bx, bz] = points[i], len = Math.hypot(bx - ax, bz - az);
      while (left < len && count < MAX) {
        const x = ax + ((bx - ax) * left) / len, z = az + ((bz - az) * left) / len, e = 2;
        n.set(restHeight(x - e, z) - restHeight(x + e, z), 2 * e, restHeight(x, z - e) - restHeight(x, z + e)).normalize();
        spin.setFromAxisAngle(up, Math.atan2(bx - ax, bz - az));
        q.setFromUnitVectors(up, n).multiply(spin);
        this.mesh.setMatrixAt(count++, m.compose(new THREE.Vector3(x, restHeight(x, z) + 0.55, z), q, new THREE.Vector3(1, 1, 1)));
        left += 11;
      }
      left -= len;
    }
    this.mesh.count = count; this.mesh.instanceMatrix.needsUpdate = true;
  }
  update(dt, t) {
    if (!this.way) return null;
    this.spent += dt;
    if (Math.hypot(t.x - this.goal.x, t.z - this.goal.z) > 26) return null;
    const result = { way: this.way, spent: this.spent, guess: this.way.seconds, goal: this.goal };
    this.clear();
    return result;
  }
}
