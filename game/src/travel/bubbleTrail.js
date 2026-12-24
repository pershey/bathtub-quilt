// 泡の尾・土ぼこり・水しぶき・紙吹雪。使い回しの粒 1 種類で描く。
import * as THREE from '../../vendor/three.module.min.js';

const COUNT = 420;
export class BubbleTrail {
  constructor(scene) {
    this.mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshPhongMaterial({ color: '#ffffff', shininess: 120, specular: 0xffffff, transparent: true, opacity: 0.86 }), COUNT);
    this.mesh.frustumCulled = false; this.bits = Array.from({ length: COUNT }, () => ({ life: 0 })); this.next = 0;
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(COUNT * 3).fill(1), 3);
    this.m = new THREE.Matrix4(); scene.add(this.mesh);
  }
  puff(x, y, z, { vx = 0, vy = 1, vz = 0, size = 0.3, life = 1, colour = '#ffffff', fall = 0, grow = 0 } = {}) {
    this.bits[this.next] = { x, y, z, vx, vy, vz, size, life, full: life, fall, grow };
    this.mesh.setColorAt(this.next, new THREE.Color(colour)); this.mesh.instanceColor.needsUpdate = true;
    this.next = (this.next + 1) % COUNT;
  }
  burst(x, y, z, n, speed, options) { for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + Math.random(), k = 0.5 + Math.random() * 0.7; this.puff(x + Math.cos(a) * (options.ring ?? 0), y, z + Math.sin(a) * (options.ring ?? 0), { ...options, vx: Math.cos(a) * speed * k, vz: Math.sin(a) * speed * k, vy: (options.vy ?? 2) * k, colour: options.colours ? options.colours[i % options.colours.length] : options.colour }); } }
  update(dt) {
    this.bits.forEach((b, i) => {
      if (b.life <= 0) { this.m.makeScale(0, 0, 0); this.mesh.setMatrixAt(i, this.m); return; }
      b.life -= dt; b.vy -= b.fall * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vx *= 1 - dt; b.vz *= 1 - dt;
      const s = Math.max(0, (b.size + b.grow * (1 - b.life / b.full)) * Math.min(1, (b.life / b.full) * 2.5));
      this.m.makeScale(s, s, s).setPosition(b.x, b.y, b.z); this.mesh.setMatrixAt(i, this.m);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }
  // 速く転がると、車輪が布の毛羽を巻き上げる。下りほど濃い
  kickFluff(t, dt) {
    const v = Math.hypot(t.vx, t.vz); if (v < 10) return;
    this.fluff = (this.fluff ?? 0) + dt * Math.min(30, (v - 8) * 1.5);
    while (this.fluff > 1) {
      this.fluff -= 1; const side = this.next % 2 ? 1 : -1, fx = Math.sin(t.heading), fz = Math.cos(t.heading);
      this.puff(t.x - fx * 2.1 + fz * side * 1.9, t.y + 0.35, t.z - fz * 2.1 - fx * side * 1.9, { vx: t.vx * 0.3 + fz * side * 2.4, vz: t.vz * 0.3 - fx * side * 2.4, vy: 1.2 + Math.random() * 1.4, size: 0.22, grow: 0.75, life: 0.5 + Math.random() * 0.35, colour: ['#fff6e2', '#ffe9c9'][this.next % 2] });
    }
  }
  // バスタブの走りから出る泡
  followTub(t, dt) {
    const v = Math.hypot(t.vx, t.vz); this.owed = (this.owed ?? 0) + dt * Math.min(26, v * 1.1 + Math.abs(t.skid) * 5);
    while (this.owed > 1) {
      this.owed -= 1; const side = Math.random() < 0.5 ? -1 : 1, fx = Math.sin(t.heading), fz = Math.cos(t.heading), back = 2.3 + Math.random();
      this.puff(t.x - fx * back + fz * side * 1.3, t.y + 0.4 + Math.random() * 1.6, t.z - fz * back - fx * side * 1.3, { vx: t.vx * 0.72 + (Math.random() - 0.5) * 3, vz: t.vz * 0.72 + (Math.random() - 0.5) * 3, vy: 1 + Math.random() * 2.4, size: 0.1 + Math.random() ** 2 * 0.36, life: 0.35 + Math.random() * 0.5, colour: ['#ffffff', '#dff6ff', '#ffe3f1'][this.next % 3] });
    }
  }
}
