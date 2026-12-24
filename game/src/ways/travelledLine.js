// 実際に通った線。地図と最後の旅の記録に残る。
export class TravelledLine {
  constructor() { this.points = []; this.metres = 0; this.byTub = 0; this.onFoot = 0; this.aboard = 0; this.topSpeed = 0; }
  update(t) {
    const last = this.points.at(-1), v = Math.hypot(t.vx, t.vz);
    this.topSpeed = Math.max(this.topSpeed, t.mode === 'tub' ? v : 0);
    if (last && Math.hypot(last.x - t.x, last.z - t.z) < 6) return;
    if (last) { const d = Math.hypot(last.x - t.x, last.z - t.z); if (d < 60) { this.metres += d; this[{ tub: 'byTub', foot: 'onFoot', aboard: 'aboard' }[t.mode]] += d; } }
    this.points.push({ x: t.x, z: t.z, mode: t.mode, jump: last && Math.hypot(last.x - t.x, last.z - t.z) > 60 });
  }
}
