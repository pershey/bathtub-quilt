// 組み立てと毎フレームの順番
import * as THREE from '../vendor/three.module.min.js';
import { Weights } from './land/landSinksUnderWeight.js';
import { SoftLand } from './land/softLand.js';
import { createGround } from './land/quiltGround.js';
import { gatherLandmarks, seatById } from './giants/walkingLandmarks.js';
import { buildBathtub } from './travel/bathtubModel.js';
import { buildPim } from './travel/pimFigure.js';
import { ChaseCamera } from './travel/chaseCamera.js';
import { KeysAndMouse } from './travel/keysAndMouse.js';
import { BubbleTrail } from './travel/bubbleTrail.js';
import { WheelTracks } from './travel/wheelTracks.js';
import { ChosenWay } from './ways/chosenWay.js';
import { TravelledLine } from './ways/travelledLine.js';
import { PARTY_THINGS } from './tasks/partyThings.js';
import { RoundThing } from './tasks/roundThingRoll.js';
import { ERRANDS } from './tasks/townErrands.js';
import { sewPockets } from './tasks/stretchedPockets.js';
import { QuiltJourney } from './journey/quiltJourney.js';
import { PartyStory } from './journey/partyStory.js';
import { HornCall } from './journey/hornCall.js';
import { ErrandBook } from './journey/errandBook.js';
import { TravelRecord } from './journey/travelRecord.js';
import { Bumps } from './journey/bumps.js';
import { savedQuilt, restoreQuilt, forgetQuilt } from './journey/savedQuilt.js';
import { LandPicture, LAND_ONLY } from './map/landPicture.js';
import { CornerMap } from './map/cornerMap.js';
import { QuiltMap } from './map/quiltMap.js';
import { ScreenCards } from './hud/screenCards.js';
import { SinkTape } from './land/sinkTape.js';
import { GoalPin } from './ways/goalPin.js';
import { drawNameTags } from './hud/nameTags.js';
import { fitCards, screenScale } from './hud/screenScale.js';
import { openTitle } from './hud/titlePage.js';
import { hangSky } from './sky/popSky.js';
import { plantTrees } from './town/districtTrees.js';
import { YarnTufts } from './town/yarnTufts.js';
import { buildTowns } from './town/sixTowns.js';
import { settleTownsfolk } from './town/townsfolk.js';
import { runTrams } from './town/breadLoafTrams.js';
import { TubBand } from './sound/tubBand.js';

const el = (id) => document.getElementById(id);
const canvas = el('world'), overlayCanvas = el('overlay'), overlay = overlayCanvas.getContext('2d');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), lens = new THREE.PerspectiveCamera(55, 1, 0.5, 9000);

const weights = new Weights(), land = new SoftLand(weights), giants = gatherLandmarks(weights, land, scene);
const ground = createGround(weights); ground.mesh.layers.enable(LAND_ONLY); scene.add(ground.mesh);
const sky = hangSky(scene); scene.traverse((o) => { if (o.isLight) o.layers.enable(LAND_ONLY); });
const trees = plantTrees(scene, weights), tufts = new YarnTufts(scene, weights),towns = buildTowns(scene, weights), errands = ERRANDS.map((e) => ({ ...e }));
const houses = towns.obstacles.filter((o) => o.r > 2.5), sinkTape = new SinkTape(scene, land), goalPin = new GoalPin(scene, land);
const cards = new ScreenCards(el('hud')), picture = new LandPicture(renderer, scene, ground.uniforms);

const game = new QuiltJourney({
  scene, weights, land, giants, errands, cards, picture, trees,
  camera: new ChaseCamera(lens), tub: buildBathtub(), figure: buildPim(), band: new TubBand(),
  things: PARTY_THINGS.map((d) => new RoundThing(d, scene, land)), pockets: sewPockets(scene),
  folk: settleTownsfolk(scene, land, errands, towns.obstacles), trams: runTrams(scene, land),
  bubbles: new BubbleTrail(scene), tracks: new WheelTracks(scene, weights), chosen: new ChosenWay(scene, weights), travelled: new TravelledLine(),
  bumps: new Bumps([...towns.obstacles, ...trees.map((t) => ({ x: t.x, z: t.z, r: 0.7 * t.size }))]),
});
scene.add(game.tub.root);
game.story = new PartyStory(game); game.horn = new HornCall(game); game.errandBook = new ErrandBook(game); game.record = new TravelRecord(game, el('record'));
const corner = new CornerMap(el('hud'), picture), map = new QuiltMap(game, overlay, el('panel')), keys = new KeysAndMouse(canvas);
canvas.addEventListener('pointermove', (e) => { if (map.open) map.move(e.clientX, e.clientY); });
canvas.addEventListener('click', (e) => { if (map.open) map.click(e.clientX, e.clientY); });

function fit() {
  const ratio = Math.min(2, devicePixelRatio);
  fitCards(); renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false); lens.aspect = innerWidth / innerHeight; lens.updateProjectionMatrix();
  overlayCanvas.width = innerWidth * ratio; overlayCanvas.height = innerHeight * ratio; overlay.setTransform(ratio, 0, 0, ratio, 0, 0); map.place();
}
addEventListener('resize', fit); fit();

let drawnAt = 0;
function drawFrame(dt) {
  game.pose(dt); game.folk.update(game.time, game.traveller, game.story.phase === 'party' ? 1 : 0);
  overlay.clearRect(0, 0, innerWidth, innerHeight);
  ground.uniforms.uTime.value = game.time; tufts.update(game.traveller);
  const passed = Math.max(0, game.time - drawnAt); drawnAt = game.time;
  sinkTape.update(passed, map.open || game.story.phase === 'party' ? [] : giants, game.traveller, lens.position); goalPin.update(passed, map.open ? null : game.goal, game.traveller);
  if (map.open) {
    const fog = scene.fog; scene.fog = null; ground.uniforms.uAsMap.value = 1; sky.spread(true); sky.update(0, new THREE.Vector3());
    renderer.render(scene, map.camera); map.draw(); scene.fog = fog; ground.uniforms.uAsMap.value = 0; sky.spread(false); return;
  }
  sky.update(dt, lens.position); renderer.render(scene, lens);
  if (!game.running) return;
  drawNameTags(overlay, game, lens, sinkTape.label,goalPin.label); corner.draw(game); cards.showTask(game); cards.showGauge(game.traveller, game.sinker()); cards.showTally(game);
}
function advance(dt) {
  const still = { go: 0, stop: 0, steer: 0, fast: false, hop: false };
  if (keys.tap('KeyM', 'KeyQ') && game.running) { if (map.open) map.close(); else map.show(); }
  if (map.open && keys.tap('Escape')) map.close();
  if (map.open) for (const k of [1, 2, 3]) if (keys.tap(`Digit${k}`)) { map.takeWay(k); break; }
  if (!map.open) {
    if (game.running) game.handleKeys(keys);
    const input = game.running ? keys.read() : still, n = Math.max(1, Math.ceil(dt / 0.0168));
    for (let i = 0; i < n; i++) { game.step(dt / n, input); input.hop = false; }
    game.trams.update(dt, game.time);
    if (game.running) { if (keys.drag[0] || keys.drag[1]) game.camera.drag(...keys.drag); if (keys.wheel) game.camera.zoom = Math.max(0.6, Math.min(2.6, game.camera.zoom * (1 + keys.wheel * 0.08))); game.camera.update(game.traveller, land, dt, [...game.things.map((b) => ({ x: b.x, y: b.mesh.position.y, z: b.z, r: b.def.r })), ...giants.map((g) => ({ x: g.x, y: g.group.position.y + g.def.top * 0.7, z: g.z, r: g.def.body * 0.8 }))], houses, giants.map((g) => ({ x: g.x, z: g.z, top: g.group.position.y + g.def.top }))); } else circleTitle();
    game.mapAge += dt; if (game.mapAge > (giants.some((g) => g.walking) ? 1.2 : 9)) { game.mapAge = 0; picture.refresh(); }
  } else game.clock += dt;
  const near = giants.reduce((a, b) => (Math.hypot(a.x - game.traveller.x, a.z - game.traveller.z) < Math.hypot(b.x - game.traveller.x, b.z - game.traveller.z) ? a : b));
  game.band.update(Math.hypot(game.traveller.vx, game.traveller.vz), near.def.id, game.story.phase === 'party');
  keys.finish();
}
function circleTitle() { const a = game.time * 0.05 + 0.4; lens.position.set(Math.sin(a) * 330, 96, 235 + Math.cos(a) * 330); lens.lookAt(20, 26, 180); }

let last = performance.now();
function loop(now) { const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; if (!game.held) { advance(dt); drawFrame(dt); } requestAnimationFrame(loop); }
game.time = 0.5; advance(0.016); picture.refresh(); requestAnimationFrame(loop);

const saved = savedQuilt();
openTitle(el('title'), { saved, onStart(fresh) { document.body.classList.add('playing'); game.band.start(); if (saved && !fresh) restoreQuilt(game, saved, seatById); else forgetQuilt(); game.start(); } });
window.plonk = { game, map, keys, seatById, advance, drawFrame, renderer, lens, land };
window.ready = true;
