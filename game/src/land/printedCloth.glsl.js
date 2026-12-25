// 地面の柄（ギンガム・水玉・縞・山形・星・うろこ・輪）と水、等高線を描くシェーダー。
import { PATCHES } from './quiltCountry.js';

export const CLOTH_VARYINGS = `
varying vec2 vLand; varying float vTrueHeight, vSunk;`;

export const CLOTH_GLSL = `
uniform sampler2D uPatchMap, uSeamMap;
uniform vec3 uInkA[${PATCHES.length}], uInkB[${PATCHES.length}];
uniform float uPrint[${PATCHES.length}];
uniform float uTime, uAsMap;
#define RGB(r, g, b) pow(vec3(r, g, b), vec3(2.2))
float band(float v, float edge, float w) { return smoothstep(edge + w, edge - w, v); }
// 遠くで柄が細かくなったら平均の濃さに溶かす
float calm(float ink, float mean, vec2 p, float cell) {
  float px = max(length(dFdx(p)), length(dFdy(p))) / cell;
  return mix(ink, mean, smoothstep(0.22, 0.62, px));
}
float printInk(float kind, vec2 p) {
  float w = max(length(dFdx(p)), length(dFdy(p))) * 0.7 + 0.02;
  if (kind < 0.5) { vec2 q = abs(fract(p / 8.0) - 0.5) * 8.0; float a = band(q.x, 2.0, w) , b = band(q.y, 2.0, w); return calm((a + b) * 0.5, 0.5, p, 8.0); }
  if (kind < 1.5) { vec2 c = p / 11.0; c.x += 0.5 * mod(floor(c.y), 2.0); vec2 q = (fract(c) - 0.5) * 11.0; return calm(band(length(q), 2.7, w), 0.19, p, 11.0); }
  if (kind < 2.5) { float s = abs(fract((p.x * 0.35 + p.y) / 15.0) - 0.5) * 15.0; return calm(band(s, 3.7, w), 0.5, p, 15.0); }
  if (kind < 3.5) { float s = abs(fract((p.y + abs(fract(p.x / 16.0) - 0.5) * 16.0) / 12.0) - 0.5) * 12.0; return calm(band(s, 2.8, w), 0.47, p, 12.0); }
  if (kind < 4.5) { vec2 c = p / vec2(12.0, 7.0); float row = floor(c.y); vec2 q = vec2(fract(c.x + 0.5 * mod(row, 2.0)) - 0.5, fract(c.y)) * vec2(12.0, 7.0); float d = abs(length(q) - 5.6); return calm(band(d, 0.55, w), 0.2, p, 9.0); }
  if (kind < 5.5) { vec2 id = floor(p / 13.0); vec2 q = (fract(p / 13.0) - 0.5) * 13.0; float a = atan(q.y, q.x) + dot(id, vec2(1.7, 2.3)); float r = 1.5 + 1.1 * cos(a * 5.0); return calm(band(length(q), r, w), 0.07, p, 13.0); }
  float r = abs(fract(length(p) / 17.0) - 0.5) * 17.0; return calm(band(r, 4.2, w), 0.5, p, 17.0);
}
vec3 clothColour(vec2 p, float trueHeight) {
  vec2 uv = p / 1300.0 + 0.5;
  int id = int(texture2D(uPatchMap, uv).r * 255.0 + 0.5);
  vec4 far = texture2D(uSeamMap, uv);
  float seam = far.r * 255.0 / 12.0, road = far.g * 16.0, seat = far.b * 34.0, town = far.a * 42.0;
  // くぼみの中と遠くは柄を静かにして、すり鉢と道の形を読ませる。地図でも静かに
  float dip = smoothstep(3.0, 20.0, -vSunk), w = max(length(dFdx(p)), length(dFdy(p)));
  float hush = max(max(dip * 0.8, smoothstep(0.1, 0.55, w) * 0.78), uAsMap * 0.68);
  vec3 col = mix(uInkA[id], uInkB[id], mix(printInk(uPrint[id], p), 0.3, hush));
  // 縫い目: 濃い溝と白い糸
  col = mix(col, uInkA[id] * 0.62, band(seam, 1.0, 0.4 + w) * 0.8);
  float run = fract((p.x + p.y) / 7.0);
  col = mix(col, vec3(1.0), band(abs(seam - 2.6), 0.42, 0.2 + w * 0.5) * step(0.4, run) * (1.0 - smoothstep(0.5, 2.0, w)));
  // 沈んだ所: 輪を 1 本越えるごとに 1 段ずつ濃くなる。道はその上に明るいまま残す
  float sunk = max(0.0, -vSunk), hoop = sunk / 5.5, hw = fwidth(hoop) + 0.0001;
  float terrace = floor(hoop) + smoothstep(0.0, max(0.06, hw), fract(hoop));
  col = mix(col, uInkA[id] * vec3(0.72, 0.36, 0.56), clamp(terrace / 6.0, 0.0, 1.0) * 0.72);
  // 町の広場
  col = mix(col, RGB(1.0, 0.965, 0.9), band(town, 39.0, 0.8 + w) * 0.72);
  // 道: クリーム色の帯、赤い縫い糸
  vec3 tape = mix(RGB(1.0, 0.97, 0.9), RGB(1.0, 0.36, 0.33), band(abs(road - 4.6), 0.42, 0.25 + w * 0.5) * step(0.35, fract((p.x - p.y) / 6.0)));
  col = mix(col, tape, band(road, 6.0, 0.35 + w));
  col = mix(col, col * 0.72, band(abs(road - 6.4), 0.4, 0.3 + w) * 0.5);
  // ランドマークの座布団
  float ring = abs(fract(seat / 9.0) - 0.5) * 9.0;
  vec3 rug = mix(RGB(1.0, 0.98, 0.94), RGB(0.98, 0.42, 0.36), band(ring, 2.0, 0.3 + w));
  col = mix(col, rug, band(seat, 29.0, 0.4 + w));
  // 等高線: 5 m ごと
  float level = trueHeight / 5.0, lw = fwidth(level) + 0.0001;
  float line = 1.0 - smoothstep(0.7, 1.9, abs(fract(level - 0.5) - 0.5) / lw);
  line *= 1.0 - smoothstep(0.12, 0.4, lw);
  col = mix(col, mix(uInkA[id] * 0.45, RGB(0.24, 0.12, 0.35), 0.4), line * 0.16);
  // 5.5 m 沈むごとに白い糸の輪が 1 本出る。どこへ転がるかが遠くから読める
  float off = abs(fract(hoop - 0.5) - 0.5) / hw;
  float thread = max(1.0 - smoothstep(0.8, 1.9, off), band(off * w, 0.95, 0.15)) * step(0.3, fract((p.x - p.y) / 5.0 + 0.5 * sin(p.x * 0.05)) + smoothstep(0.6, 1.6, w));
  float shade = step(0.6, hoop) * (1.0 - smoothstep(0.16, 0.5, hw)) * step(0.0, trueHeight);
  col = mix(col, RGB(0.36, 0.16, 0.42), max(1.0 - smoothstep(1.8, 3.2, off), band(off * w, 0.95, 0.2)) * 0.22 * shade);
  col = mix(col, vec3(1.0), thread * 0.95 * step(0.6, hoop) * (1.0 - smoothstep(0.16, 0.5, hw)) * step(0.0, trueHeight));
  // 水
  if (trueHeight < 0.0) {
    float deep = clamp(-trueHeight / 13.0, 0.0, 1.0);
    vec3 sea = mix(RGB(0.42, 0.93, 0.9), RGB(0.08, 0.62, 0.86), sqrt(deep));
    vec2 c = p / vec2(26.0, 13.0) + vec2(uTime * 0.02, 0.0); float row = floor(c.y);
    vec2 q = vec2(fract(c.x + 0.5 * mod(row, 2.0)) - 0.5, fract(c.y)) * vec2(26.0, 13.0);
    float wave = band(abs(length(q) - 11.0 - sin(uTime * 0.8 + row) * 0.7), 0.55, 0.2 + w) * (1.0 - smoothstep(1.5, 6.0, w));
    sea = mix(sea, vec3(1.0), wave * 0.2);
    float foam = band(abs(-trueHeight - 1.5 - 0.7 * sin(uTime * 1.3 + p.x * 0.06)), 0.24, 0.2) * 0.8 + band(-trueHeight, 0.5, 0.25);
    col = mix(sea, vec3(1.0), clamp(foam, 0.0, 1.0));
  }
  return col;
}`;
