// 道を行き来する食パン型の乗り合い車と、草の上のもこもこした羊
import * as THREE from '../../vendor/three.module.min.js';
import { ShapeBag } from '../build/shapeBag.js';
import { VINYL, vinylPart } from '../build/vinylFinish.js';
import { ROADS } from '../land/seamRoads.js';
import { scatter } from './scatterPlaces.js';

export function runTrams(scene, land) {
  const trams = Array.from({ length: 9 }, (_, i) => {
    const bag = new ShapeBag(), c = ['#ff8a3d', '#37a6f4', '#ff5fa8'][i % 3];
    bag.box('#fff3df', [0, 1.5, 0], [2.4, 1.6, 5.4]).can('#d9925a', [0, 2.3, 0], 1.2, 1.2, 5.4, [Math.PI / 2, 0, 0]).box(c, [0, 0.95, 0], [2.6, 0.6, 5.7]);
    for (const s of [-1, 1]) { for (const z of [-1.7, 0, 1.7]) bag.box('#8fe0ff', [s * 1.2, 1.9, z], [0.12, 0.8, 1.1]); for (const z of [-1.8, 1.8]) bag.ring('#3a1f4d', [s * 1.25, 0.6, z], 0.42, 0.2, [0, Math.PI / 2, 0]); }
    bag.ball('#fff3b0', [-0.7, 1.2, 2.85], 0.24).ball('#fff3b0', [0.7, 1.2, 2.85], 0.24);
    const mesh = vinylPart(bag, 0.05); scene.add(mesh); return { mesh, road: ROADS[(i * 5 + 2) % ROADS.length], s: i * 1.3, way: i % 2 ? 1 : -1, pace: 0.8 + (i % 3) * 0.2 };
  });
  const sheepSpots = scatter(42, 1234, { gap: 7, road: 11 }), wool = new ShapeBag(true);
  wool.ball('#ffffff', [0, 1.1, 0], [0.9, 0.8, 1.2]).ball('#ffffff', [0.3, 1.6, -0.4], 0.6).ball('#ffffff', [-0.3, 1.5, 0.4], 0.6).ball('#3a1f4d', [0, 1.4, 1.3], [0.36, 0.42, 0.42]); for (const s of [-1, 1]) for (const z of [-0.6, 0.6]) wool.can('#3a1f4d', [s * 0.4, 0.3, z], 0.1, 0.1, 0.7);
  const flock = new THREE.InstancedMesh(wool.geometry(), VINYL, sheepSpots.length); flock.castShadow = true; flock.frustumCulled = false; scene.add(flock);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  return { trams, update(dt, time) {
    for (const t of trams) {
      t.s += t.way * t.pace * dt; const last = t.road.points.length - 1;
      if (t.s >= last || t.s <= 0) { t.s = Math.max(0, Math.min(last, t.s)); t.way *= -1; }
      const i = Math.min(last - 1, Math.floor(t.s)), f = t.s - i, [ax, az] = t.road.points[i], [bx, bz] = t.road.points[i + 1], a = Math.atan2((bx - ax) * t.way, (bz - az) * t.way);
      const x = ax + (bx - ax) * f - Math.cos(a) * 2.6, z = az + (bz - az) * f + Math.sin(a) * 2.6;
      t.x = x; t.z = z; t.mesh.position.set(x, land.surface(x, z), z); t.mesh.rotation.set(0, a, 0);
      const s = land.slope(x, z); t.mesh.rotation.order = 'YXZ'; t.mesh.rotation.x = Math.atan(-(s.x * Math.sin(a) + s.z * Math.cos(a)));
    }
    sheepSpots.forEach((p, i) => { const h = Math.max(0, Math.sin(time * 1.4 + i * 2.3)) * 0.4; m.compose(new THREE.Vector3(p.x, land.surface(p.x, p.z) + h - 0.1, p.z), q.setFromAxisAngle(up, p.turn + Math.sin(time * 0.2 + i)), new THREE.Vector3(1.3, 1.3, 1.3)); flock.setMatrixAt(i, m); });
    flock.instanceMatrix.needsUpdate = true;
  } };
}
