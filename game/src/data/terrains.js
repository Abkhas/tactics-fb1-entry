// The 18 terrains a map is built from. A tile's terrace height is drawn in the terrain's three
// faces (top, west side, south side), so every terrain carries its own bright isometric palette.
// Keywords are read by the board and the tide:
//   slick   pushed units slide one tile further
//   sacred  a unit that starts its turn here gains morale
//   high    this tile drains: the rising tide needs one more terrace to flood it
//   spring  water climbs one terrace faster here
//   shelter a unit here takes no drowning damage
//   thorn   a unit that steps here takes damage
//   haste   a unit that starts its turn here gets one more move
//   fog     a unit here is harder to hit
//   brittle after the tide floods it twice the terrace crumbles one level

export const TERRAINS = [
  {
    id: 'sandbank', name: 'Sandbank', short: 'Sand', cost: 1, keywords: [],
    top: '#f6e7bd', left: '#e6cd92', right: '#d3b273', edge: '#fff6d8',
    text: 'Warm, flat and easy to cross. Nothing hides here.',
  },
  {
    id: 'shellterrace', name: 'Shell Terrace', short: 'Shells', cost: 1, keywords: ['sacred'],
    top: '#fde4d3', left: '#eec3aa', right: '#d9a283', edge: '#fff1e6',
    text: 'A rise of old shells. Units that start their turn here gain 3 morale.',
  },
  {
    id: 'reefshelf', name: 'Reef Shelf', short: 'Reef', cost: 2, keywords: ['thorn'],
    top: '#f7d9c7', left: '#e3b294', right: '#c98d6c', edge: '#ffeede',
    text: 'Razor coral. Entering costs 2 move and 2 damage.',
  },
  {
    id: 'kelpbed', name: 'Kelp Bed', short: 'Kelp', cost: 1, keywords: ['fog', 'slick'],
    top: '#cfe8b6', left: '#a9ce8c', right: '#7fae68', edge: '#eaf7d9',
    text: 'Thick green fronds: +15 evade here, but pushed units slide.',
  },
  {
    id: 'basaltstep', name: 'Basalt Step', short: 'Basalt', cost: 1, keywords: ['high'],
    top: '#cfc6de', left: '#a89bc0', right: '#7f709c', edge: '#eae3f4',
    text: 'Dark stone that holds back the tide one terrace.',
  },
  {
    id: 'saltflat', name: 'Salt Flat', short: 'Salt', cost: 1, keywords: ['brittle'],
    top: '#f3f5f7', left: '#d8dde3', right: '#b9c2cc', edge: '#ffffff',
    text: 'White crust. The tide eats it: after two floods it drops a terrace.',
  },
  {
    id: 'mudflat', name: 'Mudflat', short: 'Mud', cost: 2, keywords: ['slick'],
    top: '#e8d3a8', left: '#cbae7e', right: '#a98c5f', edge: '#f7e6c2',
    text: 'Soft ground: costs 2 move, and pushed units slide one further.',
  },
  {
    id: 'boneshoal', name: 'Bone Shoal', short: 'Bones', cost: 1, keywords: ['sacred', 'thorn'],
    top: '#f4ecd8', left: '#d9cdb2', right: '#b7a985', edge: '#fffaf0',
    text: 'The ribs of something huge. Gain 3 morale, take 1 damage.',
  },
  {
    id: 'coralgarden', name: 'Coral Garden', short: 'Coral', cost: 1, keywords: ['sacred'],
    top: '#ffd6e1', left: '#f2aec0', right: '#d9879c', edge: '#fff0f5',
    text: 'Living colour. Units that start here gain 4 morale.',
  },
  {
    id: 'obsidianglass', name: 'Obsidian Glass', short: 'Obsidian', cost: 2, keywords: ['slick', 'high'],
    top: '#c8bede', left: '#9c8cc0', right: '#6f5f95', edge: '#e8e0f6',
    text: 'Black volcanic glass: holds the tide, but everything slides on it.',
  },
  {
    id: 'shrinestone', name: 'Shrine Stone', short: 'Shrine', cost: 1, keywords: ['sacred', 'high'],
    top: '#fbe8c4', left: '#e6c78f', right: '#c8a260', edge: '#fff7e2',
    text: 'Carved stone of the old tide shrines. Holds back water, lifts morale.',
  },
  {
    id: 'ropebridge', name: 'Rope Bridge', short: 'Bridge', cost: 1, keywords: ['slick'],
    top: '#efd2a2', left: '#d2ad72', right: '#ac854c', edge: '#fbe6c4',
    text: 'Rope and planks over the water. Pushed units slide off it.',
  },
  {
    id: 'driftwooddeck', name: 'Driftwood Deck', short: 'Deck', cost: 1, keywords: ['shelter'],
    top: '#ead9bd', left: '#cbb391', right: '#a68a62', edge: '#f9eeda',
    text: 'A raft of grey planks. Units here take no drowning damage.',
  },
  {
    id: 'tidegate', name: 'Tide Gate', short: 'Gate', cost: 1, keywords: ['spring'],
    top: '#d9e9f7', left: '#aec9e2', right: '#84a7c8', edge: '#f0f8ff',
    text: 'A sluice in the old sea wall: water climbs one terrace faster here.',
  },
  {
    id: 'pearlhollow', name: 'Pearl Hollow', short: 'Pearl', cost: 1, keywords: ['sacred', 'shelter'],
    top: '#fbe9f2', left: '#e6c4d8', right: '#c79bb4', edge: '#fff3f9',
    text: 'A sheltered nook of pearl. No drowning, and morale each turn.',
  },
  {
    id: 'ashvent', name: 'Ash Vent', short: 'Ash', cost: 1, keywords: ['thorn', 'high'],
    top: '#e3d6cf', left: '#c2b0a6', right: '#9c877b', edge: '#f2e8e2',
    text: 'Hot ash and stone: holds the tide, burns the feet (3 damage).',
  },
  {
    id: 'frostshelf', name: 'Frost Shelf', short: 'Frost', cost: 1, keywords: ['slick', 'fog'],
    top: '#e4f4fb', left: '#bcdceb', right: '#94bcd2', edge: '#f4fcff',
    text: 'Slick ice: +10 evade here, and pushes slide.',
  },
  {
    id: 'deeptrench', name: 'Deep Trench', short: 'Trench', cost: 3, keywords: [],
    top: '#9fd0e0', left: '#6fa9c0', right: '#4a7f9c', edge: '#d4f0f8',
    text: 'A drop into deep water: 3 move to climb through, and it floods first.',
  },
];

export const TERRAIN_BY_ID = new Map(TERRAINS.map((terrain) => [terrain.id, terrain]));
