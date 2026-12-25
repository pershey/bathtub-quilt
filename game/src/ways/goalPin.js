// 今の行き先に刺さる、大きなまち針。国のどこからでも向かう先が見える。
import * as THREE from '../../vendor/three.module.min.js';
import { ShapeBag } from '../build/shapeBag.js';
import { MATTE } from '../build/vinylFinish.js';

const TALL = 46, HEAD = 7;

export class GoalPin {
  constructor(scene, land) {
    this.land = land; this.at = ''; this.drop = 0;
    const bag = new ShapeBag();
    bag.can('#ffffff', [0, TALL / 2, 0], 1.1, 0.5, TALL).ball('#ff2f6d', [0, TALL, 0], HEAD).ball('#ffd3e0', [-HEAD * 0.45, TALL + HEAD * 0.5, HEAD * 0.45], HEAD * 0.26);
    this.pin = new THREE.Mesh(bag.geometry(), MATTE()); this.pin.visible = false; scene.add(this.pin);
    this.label = null;
  }
  update(dt, goal, traveller) {
    const far = goal ? Math.hypot(goal.x - traveller.x, goal.z - traveller.z) : 0;
    this.pin.visible = far > 75; this.label = null;
    if (!this.pin.visible) { this.at = ''; return; }
    // 行き先が変わったら、上から落ちて刺さる
    if (this.at !== goal.name) { this.at = goal.name; this.drop = 60; }
    this.drop *= Math.exp(-dt * 6);
    const y = this.land.surface(goal.x, goal.z) + this.drop - 2;
    this.pin.position.set(goal.x, y, goal.z); this.pin.rotation.z = 0.06;
    this.label = { x: goal.x, y: y + TALL + HEAD + 6, z: goal.z, words: goal.name, far };
  }
}
