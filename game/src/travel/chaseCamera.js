// 追いかけるカメラ: 地平線を上から 1/3 に置き、速いほど下がって広く写す。
import * as THREE from '../../vendor/three.module.min.js';
import { roomBehind, EAVES } from './cameraRoom.js';

const LENS = { tub: { back: 12.5, up: 6.8, look: 17 }, foot: { back: 9.5, up: 4.3, look: 9 }, aboard: { back: 40, up: 17, look: 60 } };

export class ChaseCamera {
  constructor(camera) { this.camera = camera; this.yaw = 0; this.swing = 0; this.pitch = 0; this.zoom = 1; this.at = new THREE.Vector3(); this.look = new THREE.Vector3(); this.idle = 0; this.fresh = true; this.shake = 0; }
  drag(dx, dy) { this.swing -= dx * 0.005; this.pitch = Math.max(-0.5, Math.min(0.9, this.pitch + dy * 0.004)); this.idle = 0; }
  snap() { this.fresh = true; }
  // 丸い物やランドマークの中に入らないよう、上へ逃がす
  keepOut(want, solids) { for (const s of solids) { const dx = want.x - s.x, dz = want.z - s.z, room = s.r + 3, d = Math.hypot(dx, dz); if (d < room && want.y < s.y + room) { const k = room / Math.max(d, 0.5); want.x = s.x + dx * k; want.z = s.z + dz * k; } } }
  // 行く手のランドマークの頭が切れないよう、主役が画面に残る範囲で視線を上げる
  liftGaze(aim, eye, yaw, t, sights) {
    const far = Math.hypot(aim.x - eye.x, aim.z - eye.z), now = Math.atan2(aim.y - eye.y, far), half = (this.camera.fov * Math.PI) / 360;
    let need = 0;
    for (const s of sights) {
      const dx = s.x - eye.x, dz = s.z - eye.z, d = Math.hypot(dx, dz), off = Math.abs(((Math.atan2(dx, dz) - yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      if (d < 70 || d > 320 || off > 0.4) continue;
      need = Math.max(need, (Math.atan2(s.top - eye.y, d) - now - half * 0.9) * (1 - off / 0.4) ** 0.5);
    }
    const spare = Math.max(0, half * 0.8 - (now - Math.atan2(t.y - eye.y, Math.hypot(t.x - eye.x, t.z - eye.z))));
    aim.y = eye.y + Math.tan(now + Math.min(need, spare, 0.2)) * far;
  }
  update(t, land, dt, solids = [], houses = [], sights = []) {
    const lens = LENS[t.mode], speed = Math.hypot(t.vx, t.vz);
    this.idle += dt;
    if (t.mode === 'tub' && this.idle > 1.6) this.swing *= Math.exp(-dt * 1.4);
    const follow = t.mode === 'foot' ? this.yaw : t.heading + (t.mode === 'tub' ? -t.steer * 0.16 : 0);
    const turn = ((follow - this.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    this.yaw = this.fresh ? t.heading : this.yaw + turn * Math.min(1, dt * 3.6);
    if (t.mode === 'foot') { this.yaw += this.swing; this.swing = 0; }
    const yaw = this.yaw + this.swing, wish = (lens.back + (t.mode === 'aboard' ? 0 : speed * 0.13)) * this.zoom, rise = lens.up * this.zoom + this.pitch * wish * 0.8;
    // 壁で詰まった分は、上へ逃がして見下ろす
    const { back, lift } = t.mode === 'aboard' ? { back: wish, lift: 0 } : roomBehind(t, yaw, wish, rise, houses), up = Math.max(rise, lift > EAVES ? lift : rise + lift);
    const cx = t.x - Math.sin(yaw) * back, cz = t.z - Math.cos(yaw) * back;
    const base = t.mode === 'aboard' ? t.y : t.y * 0.55 + land.surface(cx, cz) * 0.45;
    const want = new THREE.Vector3(cx, Math.max(base + up, land.surface(cx, cz) + 2.2), cz);
    if (t.mode !== 'aboard') this.keepOut(want, solids);
    // 近くへ寄った分だけ見る先も手前にして、主役を画面に残す
    const ahead = lens.look * Math.min(1, (back / wish) ** 1.5), lx = t.x + Math.sin(yaw) * ahead, lz = t.z + Math.cos(yaw) * ahead;
    const aim = new THREE.Vector3(lx, t.y + (t.mode === 'aboard' ? -6 : 2.4) + (t.mode === 'aboard' ? 0 : Math.min(3.5, (land.surface(lx, lz) - t.y) * 0.45)), lz);
    if (t.mode !== 'aboard') this.liftGaze(aim, want, yaw, t, sights);
    const k = this.fresh ? 1 : 1 - Math.exp(-dt * 7);
    this.at.lerp(want, k); this.look.lerp(aim, this.fresh ? 1 : 1 - Math.exp(-dt * 9));
    this.camera.position.copy(this.at);
    if (this.shake > 0.01) { this.camera.position.y += Math.sin(performance.now() * 0.05) * this.shake * 0.5; this.shake *= Math.exp(-dt * 5); }
    this.camera.lookAt(this.look);
    const fov = 52 + Math.min(14, speed * 0.34);
    this.camera.fov += (fov - this.camera.fov) * (this.fresh ? 1 : Math.min(1, dt * 3));
    this.camera.updateProjectionMatrix();
    this.fresh = false;
  }
}
