// 地面のメッシュ。頂点は元の高さだけ持ち、沈みはシェーダーで足す。
import * as THREE from '../../vendor/three.module.min.js';
import { WORLD_HALF, PATCHES, DISTRICTS } from './quiltCountry.js';
import { GRID, CELL, restHeight } from './hillShapes.js';
import { SAG_GLSL } from './landSinksUnderWeight.js';
import { CLOTH_VARYINGS, CLOTH_GLSL } from './printedCloth.glsl.js';
import { PULLED_CLOTH_GLSL } from './pulledCloth.glsl.js';
import { bakeSeams } from './paintedSeams.js';

const FAR = 5200;

function groundGeometry() {
  const position = [], lean = [], index = [];
  for (let j = 0; j < GRID; j++) for (let i = 0; i < GRID; i++) {
    const x = -WORLD_HALF + i * CELL, z = -WORLD_HALF + j * CELL, e = CELL;
    position.push(x, restHeight(x, z), z);
    lean.push((restHeight(x + e, z) - restHeight(x - e, z)) / (2 * e), (restHeight(x, z + e) - restHeight(x, z - e)) / (2 * e));
  }
  for (let j = 0; j < GRID - 1; j++) for (let i = 0; i < GRID - 1; i++) {
    const a = j * GRID + i, b = a + 1, c = a + GRID, d = c + 1;
    index.push(a, c, b, b, c, d);
  }
  // 外海: 4 枚の大きな板
  const w = WORLD_HALF;
  for (const [x0, z0, x1, z1] of [[-FAR, -FAR, FAR, -w], [-FAR, w, FAR, FAR], [-FAR, -w, -w, w], [w, -w, FAR, w]]) {
    const n = position.length / 3;
    for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) { position.push(x, -15, z); lean.push(0, 0); }
    index.push(n, n + 2, n + 1, n + 1, n + 2, n + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('lean', new THREE.Float32BufferAttribute(lean, 2));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(position.length).fill(0).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  g.setIndex(index);
  return g;
}

function patchInks() {
  const tint = new THREE.Color();
  const shift = (hex, tone) => { tint.set(hex); const hsl = tint.getHSL({}); return new THREE.Color().setHSL((hsl.h + [0, 0.018, -0.02][tone] + 1) % 1, hsl.s, Math.min(0.96, hsl.l + [0, 0.045, -0.03][tone])); };
  return {
    uInkA: { value: PATCHES.map((p) => shift(DISTRICTS[p.district].a, p.tone)) },
    uInkB: { value: PATCHES.map((p) => shift(DISTRICTS[p.district].b, 0)) },
    uPrint: { value: PATCHES.map((p) => DISTRICTS[p.district].print) },
  };
}

export function createGround(weights) {
  const seams = bakeSeams();
  const uniforms = { ...patchInks(), uPatchMap: { value: seams.patchMap }, uSeamMap: { value: seams.seamMap }, uTime: { value: 0 }, uAsMap: { value: 0 } };
  const material = new THREE.MeshLambertMaterial({ color: 0xffffff });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms, weights.uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nattribute vec2 lean;${CLOTH_VARYINGS}\n${SAG_GLSL}`)
      .replace('#include <beginnormal_vertex>', `vec3 sag = sagAt(position.xz); vTrueHeight = position.y + sag.x; vSunk = sag.x; vLand = position.xz;
        float dry = step(0.0, vTrueHeight); vec3 objectNormal = normalize(vec3(-(lean.x + sag.y) * dry, 1.0, -(lean.y + sag.z) * dry));`)
      .replace('#include <begin_vertex>', 'vec3 transformed = vec3(position.x, max(0.0, vTrueHeight), position.z);');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>${CLOTH_VARYINGS}\n${CLOTH_GLSL}\n${PULLED_CLOTH_GLSL}`)
      .replace('#include <color_fragment>', 'vec3 pull = pulledCloth(vLand, vTrueHeight); diffuseColor.rgb = clothColour(vLand, vTrueHeight) * mix(vec3(0.62, 0.3, 0.55), vec3(1.0), pull.z);')
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(normal - mat3(viewMatrix) * vec3(pull.x, 0.0, pull.y));');
  };
  const mesh = new THREE.Mesh(groundGeometry(), material);
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}
