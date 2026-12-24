// 徒歩: 急な坂を登れ、橋の無い水は泳ぐ。遅いが行けない所がない。
import { moveOverLand } from './bathtubRoll.js';

export const FOOT = { walk: 6.5, run: 9.8, swim: 3.4 };

export function walkPim(t, input, viewYaw, land, dt) {
  const depth = land.waterDepth(t.x, t.z), s = land.slope(t.x, t.z);
  t.afloat = depth > 1.3;
  const wantX = input.steer * -1, wantZ = input.go - input.stop, m = Math.hypot(wantX, wantZ);
  let vx = 0, vz = 0;
  if (m > 0) {
    const yaw = viewYaw + Math.atan2(wantX, wantZ);
    vx = Math.sin(yaw); vz = Math.cos(yaw);
    const up = s.x * vx + s.z * vz;
    const pace = (t.afloat ? FOOT.swim : input.fast ? FOOT.run : FOOT.walk) * (1 - Math.min(0.6, Math.max(-0.15, up * 0.9)));
    vx *= pace; vz *= pace;
    const turn = ((yaw - t.heading + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    t.heading += turn * Math.min(1, dt * 11);
  }
  const k = Math.min(1, dt * (t.airborne ? 1.5 : 9));
  t.vx += (vx - t.vx) * k; t.vz += (vz - t.vz) * k;
  t.grade = -(s.x * Math.sin(t.heading) + s.z * Math.cos(t.heading));
  t.along = Math.hypot(t.vx, t.vz);
  t.stride += t.along * dt * 1.35;
  moveOverLand(t, land, dt);
  if (input.hop && !t.airborne && !t.afloat) { t.vy = 8.5; t.airborne = true; t.airTime = 0; t.y += 0.1; }
}
