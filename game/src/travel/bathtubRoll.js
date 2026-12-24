// バスタブの走り: 斜面で加速し、上りで重い。横すべり・ジャンプ・着地の沈み込み。
import { onTape } from '../land/seamRoads.js';

// 道のテープの上は速く、布の上は少し重い
export const TUB = { pull: 15, slick: 1.4, kick: 3.8, kickTop: 10, tapeTop: 21, sailTop: 18, sailKick: 6, drag: 0.0023, roll: 0.35, clothRoll: 1.3, grip: 3.4, hop: 7, springHop: 12.5 };

// 遅い時ほど強く踏める。急な上りでも止まりきらない
export function tubPush(v, tape, parts) {
  const base = parts.curtain ? TUB.sailKick : TUB.kick, top = (parts.curtain ? TUB.sailTop : TUB.kickTop) + (tape ? TUB.tapeTop - TUB.kickTop : 0);
  return v < top ? base * (1 + Math.max(0, 1 - Math.abs(v) / 10) * 1.5) * (tape ? 1.25 : 1) : 0;
}

// 泡ですべるので、同じ傾きなら上りの重さより下りの勢いが勝つ
export const slopePush = (grade) => grade * TUB.pull * (grade > 0 ? TUB.slick : 1);

export function rollBathtub(t, input, land, parts, dt) {
  const fx = Math.sin(t.heading), fz = Math.cos(t.heading);
  let along = t.vx * fx + t.vz * fz, side = t.vx * fz - t.vz * fx;
  const true_ = land.height(t.x, t.z), afloat = true_ < -0.7 && t.y < 0.6;
  t.afloat = afloat;
  const speed = Math.hypot(t.vx, t.vz), s = land.slope(t.x, t.z);
  t.grade = -(s.x * fx + s.z * fz);
  const turn = 2.1 * Math.min(1, speed / 5) / (1 + speed / 38) * (along < -0.5 ? -1 : 1);
  t.steer += (input.steer - t.steer) * Math.min(1, dt * 7);
  t.heading -= t.steer * turn * dt * (t.airborne ? 0.35 : 1);
  if (afloat) {
    const canSail = parts.plug;
    if (canSail) { along += (input.go * 5 - input.stop * 4) * dt; along -= along * Math.abs(along) * 0.035 * dt + along * 0.12 * dt; }
    else { t.vx = t.vx * (1 - 1.5 * dt); t.vz = t.vz * (1 - 1.5 * dt); driftAshore(t, land, dt); }
    if (canSail) { side *= Math.exp(-2.2 * dt); t.vx = fx * along + fz * side; t.vz = fz * along - fx * side; }
  } else if (!t.airborne) {
    const tape = onTape(t.x, t.z);
    along += slopePush(t.grade) * dt;
    side += -(s.x * fz - s.z * fx) * TUB.pull * dt;
    if (input.go) along += tubPush(along, tape, parts) * dt;
    if (input.stop) along += (along > 0.4 ? -11 : -3.2) * dt * (along < -5 ? 0 : 1);
    along -= Math.sign(along) * Math.min(Math.abs(along), ((tape ? TUB.roll : TUB.clothRoll) + TUB.drag * along * along) * dt);
    side *= Math.exp(-TUB.grip * dt * (input.stop && speed > 12 ? 0.3 : 1));
    t.vx = fx * along + fz * side; t.vz = fz * along - fx * side;
  }
  t.skid = side;
  t.along = along;
  moveOverLand(t, land, dt);
  if (input.hop && !t.airborne) { t.vy = Math.max(t.vy, 0) + (parts.springs ? TUB.springHop : TUB.hop); t.airborne = true; t.y += 0.1; }
}

function driftAshore(t, land, dt) {
  const e = 4, gx = land.height(t.x + e, t.z) - land.height(t.x - e, t.z), gz = land.height(t.x, t.z + e) - land.height(t.x, t.z - e), g = Math.hypot(gx, gz) + 1e-4;
  t.vx += (gx / g) * 9 * dt; t.vz += (gz / g) * 9 * dt;
}

export function moveOverLand(t, land, dt) {
  const v = Math.hypot(t.vx, t.vz); if (v > 62) { t.vx *= 62 / v; t.vz *= 62 / v; }
  t.x += t.vx * dt; t.z += t.vz * dt;
  const far = Math.hypot(t.x, t.z);
  if (far > 640) { t.x *= 640 / far; t.z *= 640 / far; t.vx *= 0.5; t.vz *= 0.5; }
  const ground = land.surface(t.x, t.z), rise = (ground - t.groundY) / Math.max(dt, 1e-3);
  t.groundY = ground;
  if (t.airborne) {
    t.vy -= 21 * dt; t.y += t.vy * dt; t.airTime += dt;
    if (t.y <= ground) { t.y = ground; t.airborne = false; t.landed = Math.min(1, Math.abs(t.vy - rise) / 16); t.vy = 0; }
  } else {
    // 地面が弾道より速く落ちたら浮く
    if (rise < t.vy - 21 * dt - 2.2 && Math.hypot(t.vx, t.vz) > 9) { t.airborne = true; t.airTime = 0; t.y += t.vy * dt; } else { t.y = ground; t.vy = Math.max(-14, Math.min(9, rise)); }
  }
}
