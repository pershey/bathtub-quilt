// 空: 色の段、放射状の光、丸い雲、水平線のクッション島
import * as THREE from '../../vendor/three.module.min.js';
import { ShapeBag } from '../build/shapeBag.js';

export const HAZE = '#c9f0f7';

export function hangSky(scene) {
  scene.fog = new THREE.Fog(HAZE, 420, 2300);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(4600, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { low: { value: new THREE.Color(HAZE) }, mid: { value: new THREE.Color('#62cdf5') }, high: { value: new THREE.Color('#2b8fe8') }, sun: { value: new THREE.Vector3(-0.55, 0.52, 0.45).normalize() } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 d; uniform vec3 low, mid, high, sun;
      void main(){ vec3 n = normalize(d); float h = max(n.y, 0.0);
        vec3 c = mix(low, mid, smoothstep(0.0, 0.2, h)); c = mix(c, high, smoothstep(0.18, 0.75, h));
        float s = dot(n, sun); vec3 side = normalize(cross(sun, vec3(0.0, 1.0, 0.0))); vec3 top = cross(side, sun);
        float ray = step(0.5, fract(atan(dot(n, top), dot(n, side)) * 14.0 / 6.2832));
        c = mix(c, vec3(1.0), ray * 0.10 * smoothstep(0.35, 0.97, s));
        c = mix(c, vec3(1.0, 0.86, 0.36), smoothstep(0.9905, 0.9915, s)); c = mix(c, vec3(1.0, 0.95, 0.7), smoothstep(0.9925, 0.9935, s));
        gl_FragColor = vec4(c, 1.0);
#include <colorspace_fragment>
      }`,
  }));
  dome.renderOrder = -10; dome.frustumCulled = false;
  scene.add(dome);

  const sunlight = new THREE.DirectionalLight('#fff2d8', 2.5);
  sunlight.castShadow = true;
  sunlight.shadow.mapSize.set(3072, 3072);
  sunlight.shadow.bias = -0.0006; sunlight.shadow.normalBias = 0.5;
  Object.assign(sunlight.shadow.camera, { left: -210, right: 210, top: 210, bottom: -210, near: 10, far: 900 });
  scene.add(sunlight, sunlight.target, new THREE.HemisphereLight('#d8f2ff', '#ffb9d2', 1.9));

  const clouds = [];
  let seed = 77; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const cloudPaint = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#9fb6d8', emissiveIntensity: 0.55, fog: false });
  for (let i = 0; i < 22; i++) {
    const bag = new ShapeBag(true), puffs = 4 + (i % 4);
    for (let p = 0; p < puffs; p++) { const r = 24 + rnd() * 26 - Math.abs(p - puffs / 2) * 5; bag.ball('#ffffff', [(p - puffs / 2) * 30, r * 0.55, rnd() * 16], [r * 1.15, r, r]); }
    bag.ball('#ffffff', [-10, 4, 4], [puffs * 19, 13, 26]);
    const cloud = new THREE.Mesh(bag.geometry(), cloudPaint), a = (i / 22) * Math.PI * 2 + rnd() * 0.2, far = 1300 + rnd() * 1500;
    cloud.position.set(Math.sin(a) * far, 200 + rnd() * 330 + far * 0.05, Math.cos(a) * far); cloud.scale.setScalar(1 + rnd() * 1.3); cloud.lookAt(0, cloud.position.y, 0);
    cloud.userData.a = a; cloud.userData.far = far; clouds.push(cloud); scene.add(cloud);
  }
  const cushions = new ShapeBag(true);
  for (let i = 0; i < 17; i++) { const a = (i / 17) * Math.PI * 2 + rnd() * 0.25, far = 1500 + rnd() * 700, r = 90 + rnd() * 130; cushions.ball(['#ff8fb8', '#ffc93c', '#a58bf5', '#57cf9b', '#ffb48a'][i % 5], [Math.sin(a) * far, -12, Math.cos(a) * far], [r, 46 + rnd() * 75, r]); }
  scene.add(new THREE.Mesh(cushions.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true })));

  // 地図を開いている間は、影の範囲を国じゅうに広げる
  const reach = (r) => { Object.assign(sunlight.shadow.camera, { left: -r, right: r, top: r, bottom: -r }); sunlight.shadow.camera.updateProjectionMatrix(); };
  return { sunlight, spread(wide) { reach(wide ? 640 : 210); }, update(dt, eye) {
    dome.position.copy(eye);
    for (const c of clouds) { c.userData.a += dt * 0.0016; c.position.x = Math.sin(c.userData.a) * c.userData.far; c.position.z = Math.cos(c.userData.a) * c.userData.far; }
    const snap = 6; sunlight.target.position.set(Math.round(eye.x / snap) * snap, 10, Math.round(eye.z / snap) * snap);
    sunlight.position.copy(sunlight.target.position).add(new THREE.Vector3(-250, 236, 205));
  } };
}
