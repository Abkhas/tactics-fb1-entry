// The 24 maps of the campaign, each on an 11 x 9 board. A map is a grid of terrain ids with
// the terraces' base heights in `lift` (added to each terrain's own look), the starting tide
// `tide` (in terraces of water above the lowest floor: 0 is dry), the `foes` it fields (ids
// from foes.js, a number is a count), the `boss` it holds, and the units you bring (`party`).
// start is where your units enter; shrine and shrineFor are the tide shrine's tile and what
// it does. Maps are ordered as a campaign: 8 chapters, each a tide shrine then a boss.

const ROWS = 9;
const COLS = 11;

/** Paint a map from rows of one-letter terrain keys. A digit sets that tile's lift; a shrine
 *  tile is the first 'w' (shrinestone). */
function paint(rows, keys) {
  const terrain = [];
  const lift = [];
  let shrineTile = -1;
  for (let row = 0; row < ROWS; row += 1) {
    const line = rows[row] ?? '';
    for (let col = 0; col < COLS; col += 1) {
      const ch = line[col] ?? '.';
      if (/[0-9]/.test(ch)) {
        terrain.push(keys['.'] ?? 'sandbank');
        lift.push(Number(ch));
      } else {
        if (ch === 'w' && shrineTile < 0) shrineTile = row * COLS + col;
        terrain.push(keys[ch] ?? 'sandbank');
        lift.push(0);
      }
    }
  }
  return { terrain, lift, shrineTile };
}

const KEYS = {
  s: 'sandbank', h: 'shellterrace', r: 'reefshelf', k: 'kelpbed', b: 'basaltstep', f: 'saltflat',
  m: 'mudflat', o: 'boneshoal', c: 'coralgarden', g: 'obsidianglass', w: 'shrinestone',
  p: 'ropebridge', d: 'driftwooddeck', t: 'tidegate', e: 'pearlhollow', a: 'ashvent',
  i: 'frostshelf', x: 'deeptrench',
};

const TIDEBREAK = [
  'sssssssssss',
  'srrrsssrrrs',
  'srhrsssshrs',
  'srrsswssrrs',
  'sssss..ssss',
  'srrss.ssrrs',
  'srhrsssshrs',
  'srrrsssrrrs',
  'sssssssssss',
];

const MAPS = [
  { id: 'tidebreak_shoals', name: 'Tidebreak Shoals', chapter: 1, kind: 'shrine', rows: TIDEBREAK, tide: 1, foes: { saltmite: 2, brinecrawler: 2 }, boss: null, party: 3, shrine: 'Every 2 turns the tide rises one terrace, and the shrine can hold it once.' },
  { id: 'shellmarket_char', name: 'Shellmarket Char', chapter: 1, kind: 'battle', rows: ['hhhhhhhhhhh', 'hs.sssss.sh', 'h.sssssss.h', 'hss.bbb.sss', 'hss.bbb.sss', 'hsss...sssh', 'hh.sssss.hh', 'h.sssssss.h', 'hhhhhhhhhhh'], tide: 1, foes: { brinecrawler: 3, barnacle_hound: 1 }, boss: null, party: 3, shrine: null },
  { id: 'mother_brine_reef', name: 'Mother Brine Reef', chapter: 1, kind: 'boss', rows: ['sssssssssss', 'srrrrrrrrrs', 'sr.......rs', 'sr.s...s.rs', 'sr..ccc..rs', 'sr.s...s.rs', 'sr.......rs', 'srrrrrrrrrs', 'sssssssssss'], tide: 2, foes: { brinecrawler: 2 }, boss: 'mother_brine', party: 3, shrine: null },
  { id: 'lantern_shrine', name: 'Lantern Shrine', chapter: 2, kind: 'shrine', rows: ['kkkkkkkkkkk', 'k.........k', 'k.hhhhhhh.k', 'k.h.....h.k', 'k.h..c..h.k', 'k.h.....h.k', 'k.hhhhhhh.k', 'k.........k', 'kkkkkkkkkkk'], tide: 1, foes: { lure_lamp: 2, gull_raider: 2 }, boss: null, party: 4, shrine: 'A sacred lantern: every sacred tile lifts morale twice while it burns.' },
  { id: 'kelp_labyrinth', name: 'Kelp Labyrinth', chapter: 2, kind: 'battle', rows: ['kkkkkkkkkkk', 'k........sk', 'k.kk.kkk..k', 'k.k..k..k.k', 'k.k.kss.k.k', 'k.k..k..k.k', 'k.kk.kkk..k', 'k........sk', 'kkkkkkkkkkk'], tide: 2, foes: { kelp_strangler: 2, eel_lancer: 2, glass_otter: 1 }, boss: null, party: 4, shrine: null },
  { id: 'lantern_eater_cave', name: 'The Eater\'s Cave', chapter: 2, kind: 'boss', rows: ['ggggggggggg', 'g.........g', 'g..ss.ss..g', 'g.s.....s.g', 'g.s..w..s.g', 'g.s.....s.g', 'g..ss.ss..g', 'g.........g', 'ggggggggggg'], tide: 2, foes: { lure_lamp: 2 }, boss: 'lantern_eater', party: 4, shrine: null },
  { id: 'whale_fall', name: 'Whale Fall', chapter: 3, kind: 'shrine', rows: ['xxxxxxxxxxx', 'x.sssss.ssx', 'x.ssssssssx', 'x.ss.oo.ssx', 'x.ss.oo.ssx', 'x.ssssssssx', 'x.sssss.ssx', 'x.........x', 'xxxxxxxxxxx'], tide: 3, foes: { brine_wraith: 2, moon_jelly: 2 }, boss: null, party: 4, shrine: 'The bones of a whale: the tide comes in slowly here, one terrace every 4 turns.' },
  { id: 'salt_flat_crossing', name: 'Salt Flat Crossing', chapter: 3, kind: 'battle', rows: ['fffffffffff', 'f.........f', 'f.ff.f.ff.f', 'f.f..f..f.f', 'f.f.fsf.f.f', 'f.f..f..f.f', 'f.ff.f.ff.f', 'f.........f', 'fffffffffff'], tide: 1, foes: { salt_witch: 2, sea_hag: 1, drowned_sailor: 2 }, boss: null, party: 4, shrine: null },
  { id: 'hollow_whale_belly', name: 'Hollow Whale Belly', chapter: 3, kind: 'boss', rows: ['ooooooooooo', 'o.........o', 'o.ooooo.o.o', 'o.o...o.o.o', 'o.o.o.o.o.o', 'o.o...o.o.o', 'o.ooooo.o.o', 'o.........o', 'ooooooooooo'], tide: 3, foes: { moon_jelly: 2 }, boss: 'hollow_whale', party: 4, shrine: null },
  { id: 'coral_garden', name: 'Coral Garden', chapter: 4, kind: 'shrine', rows: ['ccccccccccc', 'c.........c', 'c.ccccc.e.c', 'c.c...c...c', 'c.c.c.c.c.c', 'c.c...c...c', 'c.ccccc.e.c', 'c.........c', 'ccccccccccc'], tide: 1, foes: { coral_serpent: 2, reef_priest: 1 }, boss: null, party: 5, shrine: 'A garden shrine: every 2 turns it heals the party 8.' },
  { id: 'puffer_flats', name: 'Puffer Flats', chapter: 4, kind: 'battle', rows: ['sssssssssss', 's.........s', 's.rrr.rrr.s', 's.r.....r.s', 's.r.bbb.r.s', 's.r.....r.s', 's.rrr.rrr.s', 's.........s', 'sssssssssss'], tide: 2, foes: { puffer_brute: 2, razor_urchin: 2, shell_guard: 1 }, boss: null, party: 5, shrine: null },
  { id: 'coral_queen_court', name: 'Coral Queen\'s Court', chapter: 4, kind: 'boss', rows: ['ccccccccccc', 'c.........c', 'c.ccc.ccc.c', 'c.c.....c.c', 'c.c..e..c.c', 'c.c.....c.c', 'c.ccc.ccc.c', 'c.........c', 'ccccccccccc'], tide: 2, foes: { reef_priest: 2, coral_serpent: 2 }, boss: 'coral_queen', party: 5, shrine: null },
  { id: 'wreck_shrine', name: 'Wreck Shrine', chapter: 5, kind: 'shrine', rows: ['ppppppppppp', 'p.........p', 'p.ddddddd.p', 'p.d.....d.p', 'p.d..w..d.p', 'p.d.....d.p', 'p.ddddddd.p', 'p.........p', 'ppppppppppp'], tide: 2, foes: { drowned_sailor: 2, wreck_golem: 1 }, boss: null, party: 5, shrine: 'A drowned shrine on a wreck: it pushes the tide back one terrace once.' },
  { id: 'anchor_yard', name: 'Anchor Yard', chapter: 5, kind: 'battle', rows: ['mmmmmmmmmmm', 'm.........m', 'm.sss.sss.m', 'm.s.....s.m', 'm.ss.rhs.ss', 'm.s.....s.m', 'm.sss.sss.m', 'm.........m', 'mmmmmmmmmmm'], tide: 2, foes: { rust_anchor: 2, crab_knight: 1, barnacle_hound: 2 }, boss: null, party: 5, shrine: null },
  {
    id: 'admiral_bridge', name: 'The Admiral\'s Bridge', chapter: 5, kind: 'boss', rows: ['ppppppppppp', 'p.........p', 'p.ppp.ppp.p', 'p.p.....p.p', 'p.p..d..p.p', 'p.p.....p.p', 'p.ppp.ppp.p', 'p.........p', 'ppppppppppp'], tide: 3, foes: { drowned_sailor: 2, sea_hag: 1 }, boss: 'drowned_admiral', party: 5, shrine: null,
  },
  { id: 'glass_shoals', name: 'Glass Shoals', chapter: 6, kind: 'shrine', rows: ['ggggggggggg', 'g.........g', 'g.ggg.ggg.g', 'g.g.....g.g', 'g.g..s..g.g', 'g.g.....g.g', 'g.ggg.ggg.g', 'g.........g', 'ggggggggggg'], tide: 2, foes: { glass_otter: 2, spine_manta: 2 }, boss: null, party: 6, shrine: 'Glass shrine: every third turn the party gains +1 speed for a turn.' },
  { id: 'urchin_forest', name: 'Urchin Forest', chapter: 6, kind: 'battle', rows: ['rrrrrrrrrrr', 'r.........r', 'r.r.r.r.r.r', 'r.r.r.r.r.r', 'r.r.r.r.r.r', 'r.r.r.r.r.r', 'r.r.r.r.r.r', 'r.........r', 'rrrrrrrrrrr'], tide: 2, foes: { razor_urchin: 3, void_urchin: 2 }, boss: null, party: 6, shrine: null },
  { id: 'glass_serpent_garden', name: 'Glass Serpent\'s Garden', chapter: 6, kind: 'boss', rows: ['ggggggggggg', 'g.........g', 'g.g.....g.g', 'g...ggg...g', 'g.g..s..g.g', 'g...ggg...g', 'g.g.....g.g', 'g.........g', 'ggggggggggg'], tide: 2, foes: { glass_otter: 2, gloom_eel: 1 }, boss: 'glass_serpent', party: 6, shrine: null },
  { id: 'salt_court', name: 'Salt Court', chapter: 7, kind: 'shrine', rows: ['fffffffffff', 'f.........f', 'f.fffffff.f', 'f.f.....f.f', 'f.f..w..f.f', 'f.f.....f.f', 'f.fffffff.f', 'f.........f', 'fffffffffff'], tide: 1, foes: { salt_witch: 2, void_urchin: 1 }, boss: null, party: 6, shrine: 'The Salt Court shrine: it halves the next tide rise.' },
  { id: 'hydra_pool', name: 'Hydra Pool', chapter: 7, kind: 'battle', rows: ['xxxxxxxxxxx', 'x.sssssss.x', 'x.sssssss.x', 'x.xsssssx.x', 'x.xxsssxx.x', 'x.xsssssx.x', 'x.sssssss.x', 'x.sssssss.x', 'xxxxxxxxxxx'], tide: 4, foes: { murk_hydra: 2, ink_slinger: 2 }, boss: null, party: 6, shrine: null },
  { id: 'sovereign_court', name: 'The Sovereign\'s Court', chapter: 7, kind: 'boss', rows: ['fffffffffff', 'f.........f', 'f.fff.fff.f', 'f.f.....f.f', 'f.f..w..f.f', 'f.f.....f.f', 'f.fff.fff.f', 'f.........f', 'fffffffffff'], tide: 2, foes: { salt_witch: 2, crab_knight: 2 }, boss: 'salt_sovereign', party: 6, shrine: null },
  { id: 'abyss_rim', name: 'Abyss Rim', chapter: 8, kind: 'shrine', rows: ['xxxxxxxxxxx', 'x.........x', 'x.xxxxxxx.x', 'x.x.....x.x', 'x.x..s..x.x', 'x.x.....x.x', 'x.xxxxxxx.x', 'x.........x', 'xxxxxxxxxxx'], tide: 5, foes: { void_urchin: 2, brine_wraith: 2 }, boss: null, party: 7, shrine: 'The rim shrine: it holds the tide for 3 turns.' },
  { id: 'herald_reef', name: 'Herald Reef', chapter: 8, kind: 'boss', rows: ['sssssssssss', 's.........s', 's.sssssss.s', 's.s.....s.s', 's.s..c..s.s', 's.s.....s.s', 's.sssssss.s', 's.........s', 'sssssssssss'], tide: 4, foes: { tide_lurker: 3, sea_hag: 1, reef_priest: 1 }, boss: 'tide_herald', party: 7, shrine: null },
  { id: 'the_undertow', name: 'The Undertow', chapter: 8, kind: 'boss', rows: ['xxxxxxxxxxx', 'x.........x', 'x.xxxxxxx.x', 'x.x.....x.x', 'x.x..s..x.x', 'x.x.....x.x', 'x.xxxxxxx.x', 'x.........x', 'xxxxxxxxxxx'], tide: 6, foes: { abyss_maw: 1 }, boss: 'the_undertow', party: 7, shrine: null },
];

/** The terraces of a map: the sea floor at the edge, the old reef rising one step per ring
 *  inward, and the shrine altar a step above the rest. Ritual maps rise two steps so the
 *  shrine court stays readable; the deep maps rise three. Painted lift digits win. */
function terraces(board) {
  const lift = board.lift.slice();
  const roof = board.shrineTile >= 0 ? 2 : 3;
  for (let y = 0; y < ROWS; y += 1) {
    for (let x = 0; x < COLS; x += 1) {
      if (x === 0 || y === 0 || x === COLS - 1 || y === ROWS - 1) continue;
      const ring = Math.min(x, y, COLS - 1 - x, ROWS - 1 - y);
      const i = y * COLS + x;
      lift[i] = Math.max(lift[i], Math.min(ring, roof));
    }
  }
  if (board.shrineTile >= 0) lift[board.shrineTile] = roof + 1;
  return lift;
}

export const MAPS_BUILT = MAPS.map((map) => {
  const board = paint(map.rows, KEYS);
  board.lift = terraces(board);
  // Land on the shore row, one ring above the flooded sea floor, not in the water itself.
  return { ...map, board, start: { x: Math.floor(COLS / 2), y: ROWS - 2 } };
});

export const MAP_BY_ID = new Map(MAPS_BUILT.map((map) => [map.id, map]));

export const CAMPAIGN = MAPS_BUILT;
