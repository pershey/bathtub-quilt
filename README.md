# bathtub-quilt

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/pershey/bathtub-quilt/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/pershey/bathtub-quilt/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

**PLONK** is an open world game in a country sewn from cloth, played with a keyboard and mouse in a desktop
browser. It is plain static files with three.js (MIT) vendored beside them and no network request; every
sound is made with Web Audio.

The one rule: **when a landmark sits, the land under it sinks, and everything rolls to it.** A teapot
elephant of 90 tons sinks a valley 47 m deep. Roads tip toward her, lakes fill round her feet, hills get
flattened into passes, and your bathtub, the sheep and a melon the size of a house all start downhill.
A tape measure drops beside whoever sits nearest, so you can read how far the ground went.

- Six walking landmarks and thirteen seats. Pick one on the map, point at a seat, and see the land sink and
  the shoreline move before you blow the horn
- Three ways to every place, timed on the land as it lies now: follow the road, cut straight across in the
  tub or on foot, or move a landmark first and roll down
- The long task: free six enormous round things and roll them to the Middle. A light one coasts over small
  rises, a sticky one creeps, and the heavy moon only moves for the heaviest landmarks. Then sit all six
  round them, and the rim of the whole country curls up into one bowl
- 24 pockets that only a heavy neighbour can stretch open, and 18 errands from the people of six towns, each
  asking for a change in the land: a pond, a slide, a view, a pass you can push a pram over
- Drive, walk, float, sail, or climb a landmark and ride on her head
- Three tub parts that open new ways: floats for water, springs for long jumps, a shower curtain for a sail
- At the end, a record of the land you left behind and every line you travelled on it

Play it: `node serve.ts`, then open http://localhost:8080. WASD or arrows drive and walk, Space hops, Shift
runs, F gets in or out of the tub, E does the thing in front of you, R calls the tub, M opens the map, 1 2 3
take a way, drag to look round.

Hand it in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

MIT licensed. three.js is MIT licensed, copyright its authors.
