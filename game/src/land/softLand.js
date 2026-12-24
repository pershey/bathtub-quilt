// 「いま」の地面: 元の高さ + 沈み。移動・転がり・任務・経路の計算はすべてここを通る。
import { restHeight, patchAt } from './hillShapes.js';
import { DISTRICTS, PATCHES } from './quiltCountry.js';

export class SoftLand {
  constructor(weights) { this.weights = weights; }
  height(x, z) { return restHeight(x, z) + this.weights.sagAt(x, z); }
  sag(x, z) { return this.weights.sagAt(x, z); }
  waterDepth(x, z) { return Math.max(0, -this.height(x, z)); }
  surface(x, z) { return Math.max(0, this.height(x, z)); }
  // 斜面の向き（上りの方向と強さ）
  slope(x, z, out = { x: 0, z: 0 }) {
    const e = 1.6;
    out.x = (this.surface(x + e, z) - this.surface(x - e, z)) / (2 * e);
    out.z = (this.surface(x, z + e) - this.surface(x, z - e)) / (2 * e);
    return out;
  }
  districtAt(x, z) { return DISTRICTS[PATCHES[patchAt(x, z).index].district]; }
  // a から b が見えるか（目の高さ・相手の高さつき）
  canSee(ax, az, ay, bx, bz, by) {
    const ha = this.surface(ax, az) + ay, hb = this.surface(bx, bz) + by, steps = 40;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      if (this.surface(ax + (bx - ax) * t, az + (bz - az) * t) > ha + (hb - ha) * t) return false;
    }
    return true;
  }
}
