// 家の壁の手前でカメラを止める。後ろへどこまで下がれるかを、家を円柱と見て求める。
export const EAVES = 11;
const SKIN = 1.4;

export function roomBehind(t, yaw, back, up, houses) {
  const dx = -Math.sin(yaw), dz = -Math.cos(yaw);
  let room = back;
  for (const h of houses) {
    const hx = h.x - t.x, hz = h.z - t.z, along = hx * dx + hz * dz;
    if (along < 0 || along > back + h.r) continue;
    const r = h.r + SKIN, aside = Math.abs(hx * dz - hz * dx);
    if (aside >= r) continue;
    const near = along - Math.sqrt(r * r - aside * aside);
    // 軒より高い所を通るなら、さえぎられない
    if ((up * Math.max(near, 0)) / back > EAVES) continue;
    room = Math.min(room, near);
  }
  // 壁がすぐ後ろなら、屋根の上から見下ろす
  return room < 5 ? { back: 5, lift: EAVES + 3 } : { back: room, lift: (back - room) * 0.35 };
}
