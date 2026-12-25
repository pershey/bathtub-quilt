// 座ったランドマークの横に巻き尺を垂らし、元の地面からどれだけ沈んだかを測って見せる。
import * as THREE from '../../vendor/three.module.min.js';
import { restHeight } from './hillShapes.js';

const MARK = 5, MARKS = 12, WIDE = 5;
const paint = (colour) => new THREE.MeshBasicMaterial({ color: colour });

export class SinkTape {
  constructor(scene, land) {
    this.land = land; this.long = 0; this.of = null; this.label = null;
    this.marks = Array.from({ length: MARKS }, (_, i) => new THREE.Mesh(new THREE.BoxGeometry(WIDE, MARK, 0.6), paint(i % 2 ? '#ffffff' : '#ffd23f')));
    this.edge = new THREE.Mesh(new THREE.BoxGeometry(WIDE + 1.6, 1, 0.4), paint('#3a1f4d'));
    this.oldGround = new THREE.Mesh(new THREE.BoxGeometry(WIDE * 3.4, 1.7, 1.2), paint('#ff2f6d'));
    this.arrow = new THREE.Mesh(new THREE.ConeGeometry(WIDE * 1.05, 6.5, 4), paint('#ff2f6d')); this.arrow.rotation.x = Math.PI;
    this.root = new THREE.Group(); this.root.add(...this.marks, this.edge, this.oldGround, this.arrow); this.root.visible = false; scene.add(this.root);
  }
  depthUnder(g) { return restHeight(g.x, g.z) - this.land.height(g.x, g.z); }
  // いちばん近くに座っている 1 体だけを測る
  nearestSitter(giants, traveller) {
    let best = null, near = 380;
    for (const g of giants) {
      const d = Math.hypot(g.x - traveller.x, g.z - traveller.z);
      if (!g.walking && d < near && d > 60 && this.depthUnder(g) > 7) { best = g; near = d; }
    }
    return best;
  }
  update(dt, giants, traveller, eye) {
    const g = this.nearestSitter(giants, traveller);
    if (g !== this.of) { this.of = g; this.long = 0; }
    this.root.visible = Boolean(g); this.label = null;
    if (!g) return;
    const depth = this.depthUnder(g);
    this.long += (depth - this.long) * (1 - Math.exp(-dt * 3));
    // 見ている人から見て左に立てる
    const away = Math.atan2(g.x - eye.x, g.z - eye.z), out = g.def.body * 1.2 + 9;
    this.root.position.set(g.x + Math.sin(away + Math.PI / 2) * out, restHeight(g.x, g.z), g.z + Math.cos(away + Math.PI / 2) * out); this.root.rotation.y = away;
    const body = Math.max(0.1, this.long - 6);
    this.marks.forEach((m, i) => { const part = Math.min(MARK, body - i * MARK); m.visible = part > 0.2; m.scale.y = Math.max(0.01, part / MARK); m.position.y = -i * MARK - part / 2; });
    this.edge.scale.y = body; this.edge.position.set(0, -body / 2, 0.5);
    this.arrow.position.y = -body - 3;
    this.label = { x: this.root.position.x, y: this.root.position.y, z: this.root.position.z, words: `land sank ${Math.round(depth)} m`, satAt: g.satAt ?? -99 };
  }
}
