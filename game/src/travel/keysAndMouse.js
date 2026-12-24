// 入力。押している間のキーと、1 回だけの合図に分ける。
export class KeysAndMouse {
  constructor(canvas) {
    this.held = new Set(); this.taps = new Set(); this.drag = [0, 0]; this.wheel = 0;
    addEventListener('keydown', (e) => { if (['Space', 'Tab', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault(); if (!e.repeat) this.taps.add(e.code); this.held.add(e.code); });
    addEventListener('keyup', (e) => this.held.delete(e.code));
    addEventListener('blur', () => this.held.clear());
    canvas.addEventListener('pointerdown', (e) => { this.down = true; canvas.setPointerCapture(e.pointerId); });
    addEventListener('pointerup', () => { this.down = false; });
    canvas.addEventListener('pointermove', (e) => { if (this.down) { this.drag[0] += e.movementX; this.drag[1] += e.movementY; } });
    canvas.addEventListener('wheel', (e) => { this.wheel += Math.sign(e.deltaY); }, { passive: true });
  }
  any(...codes) { return codes.some((c) => this.held.has(c)); }
  tap(...codes) { const hit = codes.find((c) => this.taps.has(c)); if (hit) this.taps.delete(hit); return !!hit; }
  read() {
    return { go: this.any('KeyW', 'ArrowUp') ? 1 : 0, stop: this.any('KeyS', 'ArrowDown') ? 1 : 0, steer: (this.any('KeyD', 'ArrowRight') ? 1 : 0) - (this.any('KeyA', 'ArrowLeft') ? 1 : 0), fast: this.any('ShiftLeft', 'ShiftRight'), hop: this.tap('Space') };
  }
  finish() { this.taps.clear(); this.drag[0] = this.drag[1] = 0; this.wheel = 0; }
}
