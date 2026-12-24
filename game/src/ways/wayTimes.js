// 線をたどるのに何秒かかるかを、実際の走りと同じ斜面の式で見積もる
import { TUB, tubPush, slopePush } from '../travel/bathtubRoll.js';
import { onTape } from '../land/seamRoads.js';
import { FOOT } from '../travel/onFoot.js';

// 道のとおりに曲がる分だけ浴槽は少し遅れる（実際に走って測った割合）。浮き無しの水では、降りて泳いで呼び直す
const BENDS = 1.13, CLIMB_OUT = 6;

// later を渡すと、wait 秒たった所から先はその地面（ランドマークが座り終えた後）を走る
export function measureWay(points, landNow, parts, byTub = true, later = null, wait = 0) {
  let v = 4, seconds = 0, down = 0, wet = 0, total = 0, climb = 0, wading = false;
  for (let i = 1; i < points.length; i++) {
    const [ax, az] = points[i - 1], [bx, bz] = points[i], len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 7));
    for (let k = 0; k < n; k++) {
      const x0 = ax + ((bx - ax) * k) / n, z0 = az + ((bz - az) * k) / n, x1 = ax + ((bx - ax) * (k + 1)) / n, z1 = az + ((bz - az) * (k + 1)) / n, ds = len / n;
      const land = later && seconds >= wait ? later : landNow;
      const h0 = land.surface(x0, z0), h1 = land.surface(x1, z1), grade = (h0 - h1) / ds, deep = land.height(x1, z1) < -0.9;
      total += ds; if (grade > 0.015) down += ds; if (grade < 0) climb += h1 - h0;
      if (deep && !wading && byTub && !parts.plug) seconds += CLIMB_OUT;
      wading = deep;
      if (deep) { wet += ds; v = parts.plug && byTub ? 9 : FOOT.swim; } else if (!byTub) v = FOOT.run * (1 - Math.min(0.6, Math.max(-0.15, -grade * 0.9)));
      else {
        const tape = onTape(x1, z1);
        v = Math.sqrt(Math.max(9, v * v + 2 * ds * (slopePush(grade) + tubPush(v, tape, parts) - (tape ? TUB.roll : TUB.clothRoll) - TUB.drag * v * v)));
      }
      seconds += (ds / v) * (byTub && onTape(x1, z1) ? BENDS : 1);
    }
  }
  return { seconds, metres: total, downhill: total ? down / total : 0, wet, climb };
}
export function clock(seconds) {
  const s = Math.round(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
