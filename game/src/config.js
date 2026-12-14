// Every number the game shares: the logical screen, the isometric board metrics, the palette,
// and the shape of a run. No module is imported here, so anything may import this.

export const VIEW = { width: 1280, height: 720 };

/** Where each part of the screen sits, in logical pixels. */
export const LAYOUT = {
  top: { x: 16, y: 10, width: 1248, height: 72 },
  board: { x: 16, y: 90, width: 856, height: 494 },
  panel: { x: 880, y: 90, width: 384, height: 494 },
  footer: { x: 16, y: 592, width: 1248, height: 118 },
};

/** The isometric cell: a diamond 72 by 36, each terrace level lifting it 17 pixels. */
export const ISO = { tileW: 72, tileH: 36, levelH: 17 };

export const TIDE = {
  /** Damage a unit takes each turn it stands in water, before the boss's own brine. */
  drown: 5,
  /** Extra drowning damage for every terrace of water above the unit's footing. */
  depth: 2,
  /** Morale lost when the water takes a unit. */
  morale: 8,
  /** Force a rising tide uses to shove a unit off a flooding tile. */
  riseForce: 1,
  /** Damage a unit takes for being rammed into another by a chain push. */
  collide: 3,
};

export const COMBAT = {
  hitMin: 5,
  hitMax: 100,
  /** Damage roll: a strike lands between 90% and 110% of its listed power. */
  rollLow: 0.9,
  rollHigh: 1.1,
  critMultiplier: 1.5,
  /** Every terrace of height advantage adds this to damage. */
  elevationDamage: 0.1,
};

export const AP = {
  perMove: 1,
  guard: 1,
  waitGain: 1,
};

export const MORALE = {
  max: 100,
  start: 50,
  hitGain: 2,
  killGain: 8,
  missLoss: 3,
  allyDown: 12,
  guardGain: 8,
  waitGain: 6,
  high: 70,
  low: 30,
};

export const PALETTE = {
  ink: '#2a2340',
  inkSoft: '#4b4366',
  paper: '#fffaf0',
  panel: '#fff6e4',
  panelEdge: '#e8cf9f',
  gold: '#f7b32b',
  goldDeep: '#c9820f',
  teal: '#0f9f8f',
  rose: '#ef5b7a',
  plum: '#7b4fa8',
  sky: '#bfeaff',
  skyLow: '#ffe6b8',
  sand: '#f4e2b8',
  sandEdge: '#d8bd82',
  stone: '#efe0b6',
  stoneSide: '#d3b273',
  stoneDeep: '#b08a4c',
  water: '#57d4ea',
  waterDeep: '#1e9ec8',
  waterFoam: '#eafcff',
  player: '#17b7a0',
  playerInk: '#0b6f63',
  foe: '#ef5b5b',
  foeInk: '#9c2a37',
  ally: '#5c8cff',
  shadow: 'rgba(74, 48, 110, 0.22)',
  range: 'rgba(23, 183, 160, 0.22)',
  rangeEdge: 'rgba(11, 111, 99, 0.65)',
  danger: 'rgba(239, 91, 91, 0.26)',
  dangerEdge: 'rgba(156, 42, 55, 0.7)',
  warning: 'rgba(247, 179, 43, 0.3)',
  warningEdge: 'rgba(201, 130, 15, 0.8)',
};

export const FONT = '"Segoe UI", system-ui, -apple-system, sans-serif';
export const FONT_MONO = 'Consolas, "Cascadia Mono", monospace';
