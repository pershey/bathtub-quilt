// 布の陰影。座ったランドマークへ向かって走る引きつれのしわと、中綿の入ったキルトのふくらみ。
// 形（当たり）は変えず、面の向きと明るさだけを変える。
import { MAX_DENTS } from './landSinksUnderWeight.js';

const FOLDS = 26;

export const PULLED_CLOTH_GLSL = `
uniform vec4 uDents[${MAX_DENTS}];
float chance(float n) { return fract(sin(n * 91.17) * 4375.85); }
// 戻り値: xy = 面の傾き、z = 明るさ
vec3 pulledCloth(vec2 p, float trueHeight) {
  if (trueHeight < 0.0) return vec3(0.0, 0.0, 1.0);
  float w = max(length(dFdx(p)), length(dFdy(p))), light = 1.0;
  vec2 lean = vec2(0.0);
  // キルト: 斜めの格子に縫い、1 ます 1 ますがふくらむ
  float near = 1.0 - smoothstep(0.25, 1.1, w);
  if (near > 0.0) {
    vec2 a = vec2(p.x + p.y, p.y - p.x) * 0.7071; a += 0.8 * sin(a.yx * 0.13);
    vec2 c = fract(a / 8.0) * 2.0 - 1.0, edge = (1.0 - abs(c)) * 4.0;
    vec2 puff = -c * c * c * 0.62 * near;
    lean += vec2(puff.x - puff.y, puff.x + puff.y) * 0.7071;
    vec2 stitch = (1.0 - smoothstep(vec2(0.1), vec2(0.42 + w), edge)) * step(0.36, fract(a.yx / 1.5));
    light -= 0.26 * max(stitch.x, stitch.y) * near;
    light -= 0.12 * (1.0 - smoothstep(0.0, 1.5, min(edge.x, edge.y))) * near;
  }
  // 引きつれ: 重い相手ほど深く長いしわが、足元から放射状に伸びる
  for (int i = 0; i < ${MAX_DENTS}; i++) {
    vec4 d = uDents[i]; vec2 q = p - d.xy; float r = length(q);
    if (d.z < 1.0 || r > d.w || r < 8.0) continue;
    float turn = atan(q.y, q.x), u = turn * ${FOLDS}.0 / 6.28318 + 0.3 * sin(turn * 5.0 + d.x), id = mod(floor(u), ${FOLDS}.0), k = chance(id + d.y);
    float side = (fract(u) - 0.5 - (k - 0.5) * 0.5) * 6.28318 / ${FOLDS}.0 * r + sin(r * 0.09 + k * 6.0) * 0.9;
    float reach = d.w * (0.4 + 0.5 * k), wide = 1.1 + r * 0.022 + w * 0.6;
    float here = smoothstep(14.0, 27.0, r) * (1.0 - smoothstep(reach * 0.45, reach, r)) * min(1.25, d.z / 30.0);
    float fold = exp(-side * side / (wide * wide));
    lean += vec2(-q.y, q.x) / r * (-2.0 * side / wide * fold) * here * 0.62;
    light -= 0.13 * here * exp(-pow((abs(side) - wide * 1.7) / wide, 2.0));
    light += 0.1 * here * fold;
  }
  return vec3(lean, light);
}`;
