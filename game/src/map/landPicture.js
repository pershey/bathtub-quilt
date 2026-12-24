// 地面だけを真上から描いて 2D の絵にする。小さい地図も旅の記録も、本物の地形の絵を使う。
import * as THREE from '../../vendor/three.module.min.js';
import { WORLD_HALF } from '../land/quiltCountry.js';

export const LAND_ONLY = 1;
const SIZE = 640;
// 描画先は線形の明るさなので画面の明るさへ直し、縮めて薄まる柄の色を少し濃くする
const TO_SCREEN = Float32Array.from({ length: 256 }, (_, i) => 255 * (i <= 0.8 ? (i / 255) * 12.92 : 1.055 * (i / 255) ** (1 / 2.4) - 0.055));
const vivid = (v, grey) => grey + (v - grey) * 1.5 - 12;

export class LandPicture {
  constructor(renderer, scene, groundUniforms) {
    Object.assign(this, { renderer, scene, groundUniforms });
    this.camera = new THREE.OrthographicCamera(-WORLD_HALF, WORLD_HALF, WORLD_HALF, -WORLD_HALF, 1, 900);
    this.camera.position.set(0, 500, 0); this.camera.up.set(0, 0, -1); this.camera.lookAt(0, 0, 0); this.camera.layers.set(LAND_ONLY);
    this.target = new THREE.WebGLRenderTarget(SIZE, SIZE, { samples: 4 });
    this.canvas = Object.assign(document.createElement('canvas'), { width: SIZE, height: SIZE });
    this.bytes = new Uint8Array(SIZE * SIZE * 4);
  }
  refresh() {
    const { renderer, scene } = this, fog = scene.fog, shadows = renderer.shadowMap.autoUpdate;
    this.groundUniforms.uAsMap.value = 0.3; scene.fog = null; renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(this.target); renderer.clear(); renderer.render(scene, this.camera);
    renderer.readRenderTargetPixels(this.target, 0, 0, SIZE, SIZE, this.bytes);
    renderer.setRenderTarget(null);
    this.groundUniforms.uAsMap.value = 0; scene.fog = fog; renderer.shadowMap.autoUpdate = shadows;
    const ctx = this.canvas.getContext('2d'), image = ctx.createImageData(SIZE, SIZE);
    for (let j = 0; j < SIZE; j++) for (let i = 0; i < SIZE; i++) {
      const a = ((SIZE - 1 - j) * SIZE + i) * 4, b = (j * SIZE + i) * 4;
      const r = TO_SCREEN[this.bytes[a]], g = TO_SCREEN[this.bytes[a + 1]], bl = TO_SCREEN[this.bytes[a + 2]], grey = r * 0.3 + g * 0.55 + bl * 0.15;
      image.data[b] = vivid(r, grey); image.data[b + 1] = vivid(g, grey); image.data[b + 2] = vivid(bl, grey); image.data[b + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
  }
  // 世界の座標 → 絵の中の 0..1
  static spot(x, z) { return [(x + WORLD_HALF) / (WORLD_HALF * 2), (z + WORLD_HALF) / (WORLD_HALF * 2)]; }
}
