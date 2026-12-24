// つやのあるビニール玩具の質感と、色つきの太い輪郭線。
import * as THREE from '../../vendor/three.module.min.js';

export const VINYL = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 60, specular: 0x55505a });
export const MATTE = () => new THREE.MeshLambertMaterial({ vertexColors: true });

const inkCache = new Map();
export function inkLine(width, colour = '#3a1f4d') {
  const key = `${width}${colour}`;
  if (!inkCache.has(key)) {
    const m = new THREE.MeshBasicMaterial({ color: colour, side: THREE.BackSide });
    m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${width.toFixed(3)};`); };
    m.customProgramCacheKey = () => key;
    inkCache.set(key, m);
  }
  return inkCache.get(key);
}

// 形の袋から、影つき・輪郭つきの部品を作る
export function vinylPart(bag, line = 0.05) {
  const g = bag.geometry(), group = new THREE.Group();
  const body = new THREE.Mesh(g, VINYL);
  body.castShadow = body.receiveShadow = true;
  group.add(body);
  if (line) group.add(new THREE.Mesh(g, inkLine(line)));
  return group;
}
