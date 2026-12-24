// やわらかい地面に残る車輪の跡（古いものから消える）
import * as THREE from '../../vendor/three.module.min.js';
import { sinkWithLand } from '../land/landSinksUnderWeight.js';
import { restHeight } from '../land/hillShapes.js';
import { BIG } from './bathtubModel.js';

const MAX = 900;
export class WheelTracks {
  constructor(scene, weights) {
    const g = new THREE.PlaneGeometry(0.42, 1.32); g.rotateX(-Math.PI / 2);
    this.mesh = new THREE.InstancedMesh(g, sinkWithLand(new THREE.MeshBasicMaterial({ color: '#7a3b6a', transparent: true, opacity: 0.2, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), weights, true), MAX);
    this.mesh.frustumCulled = false; this.mesh.count = 0; this.next = 0; this.total = 0; this.last = null; scene.add(this.mesh);
    this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.spin = new THREE.Quaternion(); this.n = new THREE.Vector3(); this.up = new THREE.Vector3(0, 1, 0);
  }
  press(t, land) {
    if (t.airborne || t.afloat || land.height(t.x, t.z) < 0.5) { this.last = null; return; }
    if (this.last && Math.hypot(t.x - this.last[0], t.z - this.last[1]) < 1.3) return;
    this.last = [t.x, t.z];
    const fx = Math.sin(t.heading), fz = Math.cos(t.heading);
    for (const s of [-1.42 * BIG, 1.42 * BIG]) {
      const x = t.x + fz * s - fx * 1.4, z = t.z - fx * s - fz * 1.4, e = 1.5;
      this.n.set(restHeight(x - e, z) - restHeight(x + e, z), 2 * e, restHeight(x, z - e) - restHeight(x, z + e)).normalize();
      this.q.setFromUnitVectors(this.up, this.n).multiply(this.spin.setFromAxisAngle(this.up, Math.atan2(t.vx, t.vz)));
      this.mesh.setMatrixAt(this.next, this.m.compose(new THREE.Vector3(x, restHeight(x, z) + 0.14, z), this.q, new THREE.Vector3(1 + Math.min(1.6, Math.abs(t.skid) * 0.2), 1, 1)));
      this.next = (this.next + 1) % MAX; this.total++;
    }
    this.mesh.count = Math.min(MAX, this.total); this.mesh.instanceMatrix.needsUpdate = true;
  }
}
