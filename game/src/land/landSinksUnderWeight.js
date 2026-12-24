// この作品の決まり: 重いものが座ると地面が沈む。CPU とシェーダーが同じ式を使う。
import * as THREE from '../../vendor/three.module.min.js';

export const MAX_DENTS = 7;
export const MAX_RIPPLES = 5;

export class Weights {
  constructor() {
    this.dents = Array.from({ length: MAX_DENTS }, () => new THREE.Vector4(0, 0, 0, 1));
    this.ripples = Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4(0, 0, 0, 0));
    this.uniforms = { uDents: { value: this.dents }, uRipples: { value: this.ripples }, uCurl: { value: 0 } };
    this.nextRipple = 0;
    this.curlTo = 0;
  }
  // 6 体が真ん中に揃うと、押された分だけ国のふちがめくれ上がり、キルト全体が 1 つの鉢になる
  curlUp(metres) { this.curlTo = metres; }
  get curl() { return this.uniforms.uCurl.value; }
  copy() {
    const other = new Weights();
    other.dents.forEach((d, i) => d.copy(this.dents[i]));
    other.uniforms.uCurl.value = this.curl;
    return other;
  }
  setDent(slot, x, z, depth, reach) { this.dents[slot].set(x, z, depth, reach); }
  addRipple(x, z, height) {
    this.ripples[this.nextRipple].set(x, z, 4, height);
    this.nextRipple = (this.nextRipple + 1) % MAX_RIPPLES;
  }
  update(dt) {
    this.uniforms.uCurl.value += (this.curlTo - this.curl) * Math.min(1, dt * 0.4);
    for (const r of this.ripples) if (r.w > 0) { r.z += 58 * dt; r.w = Math.max(0, r.w - r.w * 0.9 * dt - 0.12 * dt); }
  }
  // 沈みの量（負の値）。only を渡すとその 1 体の分だけ。
  sagAt(x, z) {
    let h = 0;
    for (const d of this.dents) {
      if (d.z === 0) continue;
      const t2 = ((x - d.x) ** 2 + (z - d.y) ** 2) / (d.w * d.w);
      if (t2 < 1) h -= d.z * (1 - t2) * (1 - t2);
    }
    for (const r of this.ripples) {
      if (r.w <= 0) continue;
      const g = (Math.hypot(x - r.x, z - r.y) - r.z) / 9;
      if (g > -3 && g < 3) h += r.w * Math.exp(-g * g);
    }
    if (this.curl > 0.01) {
      const far = Math.hypot(x, z), k = clamp01((far - CURL.from) / CURL.over), out = clamp01((far - CURL.hem) / CURL.fall);
      h += this.curl * k * k * (3 - 2 * k) * (1 - out * out * (3 - 2 * out));
    }
    return h;
  }
}
const clamp01 = (v) => Math.max(0, Math.min(1, v));
// めくれ上がりの始まり・幅・ふちの折り返し（m）
const CURL = { from: 120, over: 270, hem: 470, fall: 150 };

export const SAG_GLSL = `
uniform float uCurl;
uniform vec4 uDents[${MAX_DENTS}];
uniform vec4 uRipples[${MAX_RIPPLES}];
vec3 sagAt(vec2 p) {
  float h = 0.0; vec2 g = vec2(0.0);
  for (int i = 0; i < ${MAX_DENTS}; i++) {
    vec4 d = uDents[i]; vec2 q = p - d.xy; float t2 = dot(q, q) / (d.w * d.w);
    if (t2 < 1.0) { float k = 1.0 - t2; h -= d.z * k * k; g += q * (4.0 * d.z * k / (d.w * d.w)); }
  }
  for (int i = 0; i < ${MAX_RIPPLES}; i++) {
    vec4 r = uRipples[i]; if (r.w <= 0.0) continue;
    vec2 q = p - r.xy; float len = length(q) + 0.001; float s = (len - r.z) / 9.0; float e = r.w * exp(-s * s);
    h += e; g += q / len * (-2.0 * s / 9.0) * e;
  }
  if (uCurl > 0.01) {
    float far = length(p) + 0.001, k = clamp((far - ${CURL.from}.0) / ${CURL.over}.0, 0.0, 1.0), o = clamp((far - ${CURL.hem}.0) / ${CURL.fall}.0, 0.0, 1.0);
    float rise = k * k * (3.0 - 2.0 * k), fold = 1.0 - o * o * (3.0 - 2.0 * o);
    h += uCurl * rise * fold;
    g += p / far * uCurl * (6.0 * k * (1.0 - k) / ${CURL.over}.0 * fold - 6.0 * o * (1.0 - o) / ${CURL.fall}.0 * rise);
  }
  return vec3(h, g);
}`;

// 地面に固定された物（家・木・旗）も同じだけ沈ませる。rigid は 1 個ずつまとまって沈む物。
// shy は、カメラのすぐ前に来ると身をすくめて道をあける物（木）。
export function sinkWithLand(material, weights, rigid = false, shy = false) {
  const point = rigid ? '(modelMatrix * instanceMatrix[3]).xz' : 'sunk.xz';
  const duck = shy ? 'vec3 root = (modelMatrix * instanceMatrix[3]).xyz; root.y += sagAt(root.xz).x; transformed *= smoothstep(11.0, 25.0, distance(cameraPosition, root));' : '';
  const move = `${duck}
    vec4 sunk = vec4(transformed, 1.0);
    #ifdef USE_INSTANCING
    sunk = instanceMatrix * sunk;
    #endif
    sunk = modelMatrix * sunk; sunk.y += sagAt(${point}).x;`;
  const patch = (shader) => {
    Object.assign(shader.uniforms, weights.uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${SAG_GLSL}`)
      .replace('#include <project_vertex>', `${move}\nvec4 mvPosition = viewMatrix * sunk; gl_Position = projectionMatrix * mvPosition;`)
      .replace('#include <worldpos_vertex>', '#if defined(USE_ENVMAP) || defined(DISTANCE) || defined(USE_SHADOWMAP) || NUM_SPOT_LIGHT_COORDS > 0\nvec4 worldPosition = sunk;\n#endif');
  };
  material.onBeforeCompile = patch;
  material.customProgramCacheKey = () => `sunk-${rigid}-${shy}-${material.type}`;
  return material;
}
export function sunkShadow(weights, rigid = false) {
  return sinkWithLand(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), weights, rigid);
}
