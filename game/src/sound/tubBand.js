// 音はすべてその場で合成する。速さで拍が増え、近くのランドマークの楽器が加わる。
const NOTES = [0, 4, 7, 9, 12, 9, 7, 4], BASS = [0, 0, 5, 7], KEY = 196;
const VOICES = { waltzer: ['triangle', 12], sponge: ['sine', 24], gumbo: ['square', 0], ticktock: ['square', 24], kettle: ['sawtooth', -12], boomer: ['sawtooth', 0] };
const hz = (n) => KEY * 2 ** (n / 12);

export class TubBand {
  constructor() { this.ctx = null; this.beat = 0; this.quiet = false; }
  start() { if (this.ctx) return; this.ctx = new AudioContext(); this.out = this.ctx.createGain(); this.out.gain.value = 0.32; this.out.connect(this.ctx.destination); this.next = this.ctx.currentTime + 0.1; this.roll = this.noise(); }
  noise() {
    const b = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.hiss = b; const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 300; g.gain.value = 0; s.connect(f).connect(g).connect(this.out); s.start(); return { f, g };
  }
  tone(freq, at, len, type = 'triangle', loud = 0.15, slide = 1) { const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = type; o.frequency.setValueAtTime(freq, at); o.frequency.exponentialRampToValueAtTime(freq * slide, at + len); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(loud, at + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, at + len); o.connect(g).connect(this.out); o.start(at); o.stop(at + len + 0.02); }
  thud(loud = 0.5) { if (this.ctx) { const t = this.ctx.currentTime; this.tone(92, t, 0.5, 'sine', loud, 0.35); } }
  plonk() { if (this.ctx) { const t = this.ctx.currentTime; this.tone(140, t, 1.1, 'sine', 0.9, 0.25); this.tone(hz(12), t + 0.08, 0.6, 'triangle', 0.25, 0.5); } }
  horn() { if (this.ctx) { const t = this.ctx.currentTime; for (const [n, d] of [[0, 0], [7, 0.16], [12, 0.32]]) this.tone(hz(n), t + d, 0.34, 'sawtooth', 0.2); } }
  chime(up = true) { if (this.ctx) { const t = this.ctx.currentTime; [0, 4, 7, 12, 16].forEach((n, i) => this.tone(hz(n + 12), t + i * 0.075, 0.4, 'triangle', 0.2)); } }
  pop() { if (this.ctx) this.tone(520, this.ctx.currentTime, 0.12, 'sine', 0.3, 2.2); }
  update(speed, near, party) {
    if (!this.ctx) return;
    this.roll.g.gain.value += ((this.quiet ? 0 : Math.min(0.12, speed * 0.003)) - this.roll.g.gain.value) * 0.1; this.roll.f.frequency.value = 180 + speed * 22;
    if (this.quiet) { this.next = this.ctx.currentTime + 0.1; return; }
    while (this.next < this.ctx.currentTime + 0.15) {
      const step = 0.25 - Math.min(0.09, speed * 0.0024), b = this.beat++, bar = BASS[(b >> 3) % 4], at = this.next;
      if (b % 4 === 0) this.tone(hz(bar - 24), at, 0.42, 'triangle', 0.26);
      if (b % 4 === 2) this.tone(hz(bar + (b % 8 === 2 ? 4 : 7)), at, 0.12, 'square', 0.035);
      const [type, octave] = VOICES[near] ?? ['triangle', 0];
      if (b % 2 === 0 || party || speed > 18) this.tone(hz(bar + NOTES[(b * 3 + (b >> 4)) % 8] + octave), at, 0.24, type, type === 'sawtooth' ? 0.04 : type === 'square' ? 0.03 : 0.08);
      if (party) this.tone(hz(bar + 12 + NOTES[b % 8]), at, 0.18, 'square', 0.03);
      this.next += step;
    }
  }
}
