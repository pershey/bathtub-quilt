// 単純な形をためて 1 つのメッシュにまとめる。色は頂点に持たせる。
import * as THREE from '../../vendor/three.module.min.js';

const BALL = new THREE.SphereGeometry(1, 24, 16), LOW_BALL = new THREE.SphereGeometry(1, 15, 11), TINY_BALL = new THREE.SphereGeometry(1, 6, 3);
const matrix = new THREE.Matrix4(), quat = new THREE.Quaternion(), euler = new THREE.Euler(), tint = new THREE.Color();
const vec = (x, y, z) => new THREE.Vector3(x, y, z);

export class ShapeBag {
  constructor(low = false) { this.parts = []; this.low = low; this.base = new THREE.Matrix4(); }
  // 以後の形をまとめて置く位置
  at(x = 0, y = 0, z = 0, ry = 0, scale = 1) {
    this.base.compose(vec(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), vec(scale, scale, scale));
    return this;
  }
  add(geometry, colour, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
    matrix.compose(vec(...pos), quat.setFromEuler(euler.set(...rot)), vec(...scale)).premultiply(this.base);
    const g = geometry.clone().applyMatrix4(matrix);
    this.parts.push({ g, colour: tint.set(colour).toArray() });
    return this;
  }
  ball(colour, pos, r, rot) { return this.add(this.low === 'tiny' ? TINY_BALL : this.low ? LOW_BALL : BALL, colour, pos, rot, Array.isArray(r) ? r : [r, r, r]); }
  can(colour, pos, top, bottom, h, rot, sides = this.low ? 10 : 24) { return this.add(new THREE.CylinderGeometry(top, bottom, h, sides), colour, pos, rot); }
  box(colour, pos, size, rot) { return this.add(new THREE.BoxGeometry(...size), colour, pos, rot); }
  ring(colour, pos, r, thick, rot, arc = Math.PI * 2) { return this.add(new THREE.TorusGeometry(r, thick, this.low ? 6 : 10, this.low ? 16 : 40, arc), colour, pos, rot); }
  tube(colour, points, thick, steps = 24) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => vec(...p)));
    return this.add(new THREE.TubeGeometry(curve, steps, thick, this.low ? 6 : 12), colour);
  }
  spun(colour, profile, pos, rot) { return this.add(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), this.low ? 14 : 36), colour, pos, rot); }
  geometry() {
    let verts = 0, tris = 0;
    for (const { g } of this.parts) { verts += g.attributes.position.count; tris += g.index.count; }
    const position = new Float32Array(verts * 3), normal = new Float32Array(verts * 3), colour = new Float32Array(verts * 3), index = new Uint32Array(tris);
    let v = 0, t = 0;
    for (const part of this.parts) {
      const n = part.g.attributes.position.count;
      position.set(part.g.attributes.position.array, v * 3);
      normal.set(part.g.attributes.normal.array, v * 3);
      for (let i = 0; i < n; i++) colour.set(part.colour, (v + i) * 3);
      for (const i of part.g.index.array) index[t++] = i + v;
      v += n;
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(position, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
    out.setAttribute('color', new THREE.BufferAttribute(colour, 3));
    out.setIndex(new THREE.BufferAttribute(index, 1));
    return out;
  }
}
