// やわらかい国の地理データ。地形・道・地図・任務はすべてこの表を読む。
export const WORLD_HALF = 650;

export const DISTRICTS = [
  { id: 'gingham', name: 'Gingham Flats', print: 0, a: '#ffc93c', b: '#fff0b8', leaf: '#ff8a3d', angle: 180, line: 'flat as a tablecloth' },
  { id: 'polka', name: 'Polka Hills', print: 1, a: '#ff8fb8', b: '#ffffff', leaf: '#37c6b4', angle: 240, line: 'round hills, short climbs' },
  { id: 'zigzag', name: 'Zigzag Side', print: 3, a: '#a58bf5', b: '#d8cbff', leaf: '#ff7a9e', angle: 305, line: 'shut in by the Bolster' },
  { id: 'stripe', name: 'Stripe Downs', print: 2, a: '#57cf9b', b: '#c4f5dc', leaf: '#ff9e5e', angle: 0, line: 'long rolls in long rows' },
  { id: 'star', name: 'Star Patch', print: 5, a: '#4a55b8', b: '#ffe27a', leaf: '#ff8fd0', angle: 60, line: 'high, cool and late' },
  { id: 'splash', name: 'Splash Bay', print: 4, a: '#ffb48a', b: '#ffe0c7', leaf: '#46c7f0', angle: 118, line: 'half land, half bath' },
  { id: 'button', name: 'The Middle', print: 6, a: '#ff6f5e', b: '#fff0df', leaf: '#ffd84a', angle: null, line: 'where everything should end up' },
];

export const SEATS = [
  { id: 'button', name: 'the Button', x: 0, z: 0 },
  { id: 'picnic', name: 'Picnic Seat', x: 30, z: 235 },
  { id: 'crumb', name: 'Crumb End', x: 135, z: 415 },
  { id: 'lap', name: "Dot's Lap", x: -235, z: 150 },
  { id: 'bubble', name: 'Bubble Top', x: -420, z: 270 },
  { id: 'bolster', name: 'Bolster Top', x: -262, z: -238 },
  { id: 'zig', name: 'Zig Corner', x: -392, z: -292 },
  { id: 'barber', name: "Barber's Rest", x: 20, z: -270 },
  { id: 'nap', name: 'Long Nap', x: -30, z: -475 },
  { id: 'lowstar', name: 'Low Star', x: 235, z: -165 },
  { id: 'nightcap', name: 'Night Cap', x: 385, z: -330 },
  { id: 'soap', name: 'Soap Shore', x: 225, z: 130 },
  { id: 'rinse', name: 'Rinse Rock', x: 430, z: 235 },
];

export const TOWNS = [
  { id: 'crumbly', name: 'Crumbly', district: 'gingham', x: -75, z: 372, houses: 11 },
  { id: 'dotton', name: 'Dotton', district: 'polka', x: -312, z: 268, houses: 10 },
  { id: 'zigby', name: 'Zigby', district: 'zigzag', x: -330, z: -415, houses: 9 },
  { id: 'stripham', name: 'Stripham', district: 'stripe', x: 140, z: -385, houses: 10 },
  { id: 'starby', name: 'Starby', district: 'star', x: 455, z: -190, houses: 9 },
  { id: 'soapham', name: 'Soapham', district: 'splash', x: 345, z: -5, houses: 9 },
];

export const ROAD_NODES = {
  B: [0, 0], G1: [-35, 170], G2: [-75, 340], G3: [70, 455],
  P1: [-150, 60], P2: [-290, 238], P3: [-455, 165],
  Z1: [-505, 0], Z2: [-490, -190], Z3: [-335, -385],
  S1: [-45, -200], S2: [120, -355], S3: [-150, -505],
  T1: [285, -255], T2: [430, -205],
  W1: [170, 25], W2: [335, 22], W3: [160, 265],
};
export const ROAD_LINKS = [
  ['B', 'G1', 18], ['G1', 'G2', -22], ['G2', 'G3', 26], ['G2', 'P2', 24], ['B', 'P1', -16], ['P1', 'P2', 22],
  ['P2', 'P3', -20], ['P3', 'Z1', 14], ['Z1', 'Z2', -20], ['Z2', 'Z3', 24], ['Z3', 'S3', 22], ['S3', 'S2', 26],
  ['S2', 'S1', -24], ['S1', 'B', 18], ['S2', 'T1', 24], ['T1', 'T2', -18], ['T2', 'W2', 24], ['W2', 'W1', -18],
  ['W1', 'B', 14], ['G3', 'W3', -18], ['W3', 'W1', -20], ['G1', 'W3', 22], ['T1', 'W1', 24],
];

// 起伏: [x, z, 半径, 高さ]
export const MOUNDS = [
  [0, 0, 150, 7], [360, -300, 230, 15], [-310, 210, 58, 15], [-245, 262, 50, 13], [-380, 205, 60, 17],
  [-190, 195, 48, 12], [-350, 330, 62, 16], [-455, 255, 55, 14], [-260, 75, 58, 14], [-400, 110, 56, 13],
  [-140, 262, 46, 9], [-440, -390, 80, 10], [-370, -220, 70, 9], [140, 340, 80, 6], [-20, 440, 70, 7],
  [430, 235, 66, 27], [300, 330, 40, 12], [210, -60, 70, 8], [90, 130, 60, 6], [490, -80, 60, 9],
];
export const BASINS = [[375, 215, 205, 47], [470, 90, 95, 26]];
export const BOLSTER = { from: [-505, -70], to: [-125, -425], height: 42, width: 78 };

const DEG = Math.PI / 180;
function makePatches() {
  const list = [{ x: 0, z: 0, district: 6, tone: 0 }];
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const ringOf = (r, n, off, wob) => {
    for (let i = 0; i < n; i++) {
      const deg = off + (i * 360) / n + (rnd() - 0.5) * wob;
      const rr = r + (rnd() - 0.5) * r * 0.16;
      list.push({ x: Math.sin(deg * DEG) * rr, z: -Math.cos(deg * DEG) * rr, district: districtByAngle(deg), tone: i % 3 });
    }
  };
  ringOf(215, 6, 0, 16);
  ringOf(355, 12, 14, 12);
  ringOf(520, 14, 2, 12);
  return list;
}
function districtByAngle(deg) {
  let best = 0, gap = 1e9;
  DISTRICTS.forEach((d, i) => {
    if (d.angle === null) return;
    const g = Math.abs(((deg - d.angle + 540) % 360) - 180);
    if (g < gap) { gap = g; best = i; }
  });
  return best;
}
export const PATCHES = makePatches();
