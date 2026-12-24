// 誰も座っていない時の地面の高さ。キルトの各布はふくらみ、縫い目でくぼむ。
import { WORLD_HALF, MOUNDS, BASINS, BOLSTER, PATCHES } from './quiltCountry.js';

export const GRID = 301;
export const CELL = (WORLD_HALF * 2) / (GRID - 1);
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const dome = (d) => (d >= 1 ? 0 : (1 - d * d) ** 2);

export function patchAt(x, z) {
  const wx = x + Math.sin(z * 0.021) * 11 + Math.sin(z * 0.047 + 1) * 4;
  const wz = z + Math.sin(x * 0.019 + 2) * 11 + Math.sin(x * 0.043) * 4;
  let first = Infinity, second = Infinity, index = 0;
  for (let i = 0; i < PATCHES.length; i++) {
    const d = Math.hypot(PATCHES[i].x - wx, PATCHES[i].z - wz);
    if (d < first) { second = first; first = d; index = i; } else if (d < second) second = d;
  }
  return { index, seam: (second - first) / 2 };
}

function rawHeight(x, z) {
  let h = 31 + Math.sin(x * 0.012 + 0.6) * 2.2 + Math.sin(z * 0.014 - x * 0.006) * 2.4;
  for (const [mx, mz, r, up] of MOUNDS) h += up * dome(Math.hypot(x - mx, z - mz) / r);
  const downs = smooth(-150, -260, z) * smooth(260, 120, Math.abs(x - 20));
  h += downs * Math.sin((x * 0.35 + z) * 0.055) * 5;
  const { from, to, height, width } = BOLSTER;
  const lx = to[0] - from[0], lz = to[1] - from[1];
  const t = clamp01(((x - from[0]) * lx + (z - from[1]) * lz) / (lx * lx + lz * lz));
  h += height * dome(Math.hypot(x - from[0] - lx * t, z - from[1] - lz * t) / width) * (0.9 + 0.1 * Math.cos(t * 26));
  for (const [bx, bz, r, down] of BASINS) h -= down * smooth(1, 0.45, Math.hypot(x - bx, z - bz) / r);
  const angle = Math.atan2(z, x), rim = 575 + 26 * Math.sin(angle * 3 + 1) + 16 * Math.sin(angle * 5 + 2);
  h += (-15 - h) * smooth(rim - 78, rim + 14, Math.hypot(x, z));
  return h + 3.2 * (1 - Math.exp(-patchAt(x, z).seam / 13)) - 2;
}

const grid = new Float32Array(GRID * GRID);
for (let j = 0; j < GRID; j++) for (let i = 0; i < GRID; i++) grid[j * GRID + i] = rawHeight(-WORLD_HALF + i * CELL, -WORLD_HALF + j * CELL);

export function restHeight(x, z) {
  const u = Math.min(GRID - 1.001, Math.max(0, (x + WORLD_HALF) / CELL)), v = Math.min(GRID - 1.001, Math.max(0, (z + WORLD_HALF) / CELL));
  const i = u | 0, j = v | 0, fu = u - i, fv = v - j, k = j * GRID + i;
  return (grid[k] * (1 - fu) + grid[k + 1] * fu) * (1 - fv) + (grid[k + GRID] * (1 - fu) + grid[k + GRID + 1] * fu) * fv;
}
