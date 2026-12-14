// The 28 foes and 10 bosses. A foe is a small stat line and a behaviour (`brain`) the enemy
// turn runs: `chase` closes on the nearest unit and strikes, `guard` holds a spot, `skirmish`
// keeps its distance, `caster` stands off and hits at range, `brute` shoves toward water,
// `lurker` waits in water and ambushes. Boss skills are named in `moves`, each with its range
// and what it does; the boss telegraph shows the next one a turn early.

export const FOES = [
  { id: 'brinecrawler', name: 'Brinecrawler', shape: 'crab', hp: 14, atk: 4, def: 1, spd: 4, move: 2, range: 1, evade: 5, brain: 'chase', text: 'A small crab that pinches ankles. Comes in numbers.' },
  { id: 'saltmite', name: 'Saltmite', shape: 'mite', hp: 9, atk: 3, def: 0, spd: 6, move: 3, range: 1, evade: 12, brain: 'chase', text: 'Tiny and fast. Easy to kill, easy to miss.' },
  { id: 'barnacle_hound', name: 'Barnacle Hound', shape: 'hound', hp: 20, atk: 5, def: 2, spd: 5, move: 3, range: 1, evade: 8, brain: 'chase', text: 'A shelled dog of the shallows. Bites and drags.' },
  { id: 'kelp_strangler', name: 'Kelp Strangler', shape: 'kelp', hp: 18, atk: 4, def: 2, spd: 3, move: 2, range: 2, evade: 5, brain: 'caster', text: 'Roots you in place from two tiles off.' },
  { id: 'gull_raider', name: 'Gull Raider', shape: 'gull', hp: 12, atk: 5, def: 1, spd: 8, move: 4, range: 1, evade: 15, brain: 'skirmish', text: 'Dive-bombs and leaves. Hard to pin down.' },
  { id: 'coral_serpent', name: 'Coral Serpent', shape: 'serpent', hp: 22, atk: 6, def: 3, spd: 6, move: 3, range: 1, evade: 8, brain: 'chase', text: 'Coils out of a coral head and lunges.' },
  { id: 'puffer_brute', name: 'Puffer Brute', shape: 'puffer', hp: 26, atk: 6, def: 4, spd: 3, move: 2, range: 1, evade: 3, brain: 'brute', text: 'Slow and spiky. Pushes you toward the tide.' },
  { id: 'eel_lancer', name: 'Eel Lancer', shape: 'eel', hp: 19, atk: 6, def: 2, spd: 7, move: 3, range: 2, evade: 10, brain: 'skirmish', text: 'Strikes at reach and slips away.' },
  { id: 'shell_guard', name: 'Shell Guard', shape: 'shell', hp: 28, atk: 5, def: 6, spd: 3, move: 2, range: 1, evade: 2, brain: 'guard', text: 'A wall of shell. Holds a lane.' },
  { id: 'ink_slinger', name: 'Ink Slinger', shape: 'squid', hp: 16, atk: 5, def: 1, spd: 6, move: 3, range: 3, evade: 9, brain: 'caster', text: 'Throws ink that blinds at range.' },
  { id: 'tide_lurker', name: 'Tide Lurker', shape: 'lurker', hp: 21, atk: 7, def: 2, spd: 5, move: 3, range: 1, evade: 10, brain: 'lurker', text: 'Hides in water and strikes when you pass.' },
  { id: 'razor_urchin', name: 'Razor Urchin', shape: 'urchin', hp: 15, atk: 5, def: 4, spd: 2, move: 1, range: 1, evade: 0, brain: 'guard', text: 'A ball of spines. Hitting it hurts back.' },
  { id: 'drowned_sailor', name: 'Drowned Sailor', shape: 'sailor', hp: 24, atk: 6, def: 3, spd: 4, move: 3, range: 1, evade: 4, brain: 'chase', text: 'Still walking, still carrying the rope.' },
  { id: 'reef_priest', name: 'Reef Priest', shape: 'priest', hp: 20, atk: 5, def: 2, spd: 5, move: 2, range: 2, evade: 7, brain: 'caster', text: 'Blesses its allies with shields.' },
  { id: 'shadow_shark', name: 'Shadow Shark', shape: 'shark', hp: 30, atk: 8, def: 3, spd: 8, move: 4, range: 1, evade: 12, brain: 'skirmish', text: 'Fast, heavy, and it circles before it strikes.' },
  { id: 'moon_jelly', name: 'Moon Jelly', shape: 'jelly', hp: 17, atk: 4, def: 1, spd: 3, move: 2, range: 1, evade: 6, brain: 'chase', text: 'Pulses and stings. Slow but persistent.' },
  { id: 'rust_anchor', name: 'Rust Anchor', shape: 'anchor', hp: 34, atk: 6, def: 7, spd: 2, move: 1, range: 1, evade: 0, brain: 'guard', text: 'A dragged anchor that will not move.' },
  { id: 'sea_hag', name: 'Sea Hag', shape: 'hag', hp: 23, atk: 7, def: 2, spd: 6, move: 3, range: 2, evade: 11, brain: 'caster', text: 'Curses at range and cackles when you miss.' },
  { id: 'glass_otter', name: 'Glass Otter', shape: 'otter', hp: 18, atk: 5, def: 2, spd: 9, move: 4, range: 1, evade: 18, brain: 'skirmish', text: 'Quick paws. Hard to hit, easy to push.' },
  { id: 'spine_manta', name: 'Spine Manta', shape: 'manta', hp: 25, atk: 7, def: 3, spd: 6, move: 3, range: 2, evade: 8, brain: 'skirmish', text: 'Glides over the board, strikes at reach.' },
  { id: 'brine_wraith', name: 'Brine Wraith', shape: 'wraith', hp: 22, atk: 8, def: 2, spd: 7, move: 3, range: 1, evade: 13, brain: 'chase', text: 'A shape in the spray. Drains and fades.' },
  { id: 'crab_knight', name: 'Crab Knight', shape: 'knight', hp: 32, atk: 7, def: 6, spd: 4, move: 2, range: 1, evade: 5, brain: 'guard', text: 'Armoured in chitin, patient as stone.' },
  { id: 'gloom_eel', name: 'Gloom Eel', shape: 'gloom', hp: 20, atk: 7, def: 1, spd: 8, move: 4, range: 2, evade: 14, brain: 'skirmish', text: 'Fast, thin, and poisonous.' },
  { id: 'wreck_golem', name: 'Wreck Golem', shape: 'golem', hp: 40, atk: 8, def: 5, spd: 2, move: 2, range: 1, evade: 0, brain: 'brute', text: 'A heap of ship that walks. Slow, but it shoves hard.' },
  { id: 'salt_witch', name: 'Salt Witch', shape: 'witch', hp: 21, atk: 8, def: 2, spd: 7, move: 3, range: 3, evade: 10, brain: 'caster', text: 'Casts from the back line and heals itself.' },
  { id: 'lure_lamp', name: 'Lure Lamp', shape: 'lamp', hp: 14, atk: 3, def: 1, spd: 9, move: 4, range: 1, evade: 20, brain: 'skirmish', text: 'A light that draws you in: quick and slippery.' },
  { id: 'murk_hydra', name: 'Murk Hydra', shape: 'hydra', hp: 38, atk: 8, def: 4, spd: 5, move: 3, range: 2, evade: 6, brain: 'chase', text: 'Three heads, three attacks a turn.' },
  { id: 'void_urchin', name: 'Void Urchin', shape: 'voidurchin', hp: 26, atk: 9, def: 5, spd: 4, move: 2, range: 1, evade: 4, brain: 'guard', text: 'Spines of nothing. Hits back hard.' },
];

export const BOSSES = [
  {
    id: 'mother_brine', name: 'Mother Brine', shape: 'bigcrab', hp: 70, atk: 8, def: 5, spd: 5, move: 2, range: 1, evade: 5, brain: 'brute',
    passive: 'Every 2nd turn the tide rises one terrace more.',
    moves: [
      { name: 'Claw Sweep', range: 1, shape: 'cross', power: 1.2, text: 'Hits every unit beside her and shoves them 2.' },
      { name: 'Brine Spray', range: 3, shape: 'single', power: 1.0, text: 'A jet of salt at range 3 that marks.' },
      { name: 'Shell Up', range: 0, shape: 'self', power: 0, text: 'Gains a 20-point shield and +4 guard.' },
    ],
    text: 'The first boss: a crab the size of a boat, and the sea answers to her.',
  },
  {
    id: 'lantern_eater', name: 'Lantern Eater', shape: 'biglamp', hp: 64, atk: 9, def: 4, spd: 7, move: 3, range: 2, evade: 12, brain: 'caster',
    passive: 'Blows out a sacred tile every turn, so morale stops rising.',
    moves: [
      { name: 'Swallow Light', range: 3, shape: 'single', power: 1.3, text: 'A dark beam that heals it for half.' },
      { name: 'Guttering', range: 2, shape: 'cross', power: 0.9, text: 'Smothers a cross of tiles: damage and a lost turn.' },
      { name: 'Dark Feast', range: 0, shape: 'self', power: 0, text: 'Heals 15 and gains 2 speed.' },
    ],
    text: 'What eats the lanterns of the shrine reef. It hates the bright tiles.',
  },
  {
    id: 'hollow_whale', name: 'Hollow Whale', shape: 'bigwhale', hp: 96, atk: 9, def: 7, spd: 3, move: 2, range: 2, evade: 0, brain: 'guard',
    passive: 'Its sinking body lowers a terrace beside it every turn.',
    moves: [
      { name: 'Song of Depths', range: 4, shape: 'all', power: 0.7, text: 'A low note that hits every unit for 0.7 and slows.' },
      { name: 'Breach', range: 2, shape: 'cross', power: 1.4, text: 'Rises up: heavy damage in a cross and shoves outward.' },
      { name: 'Barnacle Bloom', range: 0, shape: 'self', power: 0, text: 'Gains a 25-point shield and spawns two Barnacle Hounds.' },
    ],
    text: 'A whale long dead, still swimming, still singing. The boards bends where it passes.',
  },
  {
    id: 'coral_queen', name: 'Coral Queen', shape: 'bigcoral', hp: 80, atk: 8, def: 6, spd: 6, move: 2, range: 3, evade: 8, brain: 'caster',
    passive: 'Every ally she has gains +2 guard while she lives.',
    moves: [
      { name: 'Bloom Lance', range: 4, shape: 'line', power: 1.2, text: 'A spear of coral down a line.' },
      { name: 'Garden Wall', range: 2, shape: 'cross', power: 0, text: 'Raises every tile in a cross by 1 terrace: a wall.' },
      { name: 'Petalfall', range: 3, shape: 'all', power: 0.5, text: 'Petals everywhere: light damage and marks the party.' },
    ],
    text: 'The reef has a queen and she has been growing for a thousand tides.',
  },
  {
    id: 'drowned_admiral', name: 'Drowned Admiral', shape: 'bigsailor', hp: 88, atk: 10, def: 6, spd: 7, move: 3, range: 2, evade: 10, brain: 'chase',
    passive: 'Commands every foe: they gain +1 speed and +1 move.',
    moves: [
      { name: 'Broadside', range: 3, shape: 'line', power: 1.3, text: 'A line of cannon shot.' },
      { name: 'Grappling Order', range: 3, shape: 'single', power: 0.8, text: 'Pulls a unit in and roots it.' },
      { name: 'All Hands', range: 0, shape: 'self', power: 0, text: 'Heals every foe 10 and gives them a shield.' },
    ],
    text: 'He went down with the fleet and took the fleet\'s orders with him.',
  },
  {
    id: 'glass_serpent', name: 'Glass Serpent', shape: 'bigserpent', hp: 78, atk: 11, def: 4, spd: 9, move: 4, range: 2, evade: 16, brain: 'skirmish',
    passive: 'After it attacks, it moves 2 tiles away.',
    moves: [
      { name: 'Prism Strike', range: 2, shape: 'single', power: 1.5, text: 'A single bright lunge at 1.5.' },
      { name: 'Shard Field', range: 3, shape: 'cross', power: 1.0, text: 'Rains glass on a cross.' },
      { name: 'Fracture', range: 0, shape: 'self', power: 0, text: 'Splits: +20 evade and 2 speed for 2 turns.' },
    ],
    text: 'Its scales are windows. Everything you hit it with comes back bright.',
  },
  {
    id: 'salt_sovereign', name: 'Salt Sovereign', shape: 'bigpriest', hp: 82, atk: 9, def: 5, spd: 5, move: 2, range: 4, evade: 6, brain: 'caster',
    passive: 'The first hit on it each turn is halved.',
    moves: [
      { name: 'Decree', range: 4, shape: 'single', power: 1.4, text: 'A word of law: heavy damage and 6 morale lost.' },
      { name: 'White Silence', range: 3, shape: 'all', power: 0.6, text: 'Every unit is slowed and marked.' },
      { name: 'Coronation', range: 0, shape: 'self', power: 0, text: 'Gains 30 shield and heals 10.' },
    ],
    text: 'The ruler of the salt flats, crowned in crust, blind and certain.',
  },
  {
    id: 'abyss_maw', name: 'Abyss Maw', shape: 'bigmaw', hp: 110, atk: 10, def: 8, spd: 4, move: 2, range: 1, evade: 2, brain: 'brute',
    passive: 'Swallows every pushed unit that lands beside it.',
    moves: [
      { name: 'Devour', range: 1, shape: 'single', power: 1.8, text: 'A bite at 1.8 that heals it fully of the damage.' },
      { name: 'Gulp', range: 2, shape: 'cross', power: 1.0, text: 'Pulls a cross of tiles in and damages them.' },
      { name: 'Hollow Roar', range: 4, shape: 'all', power: 0.8, text: 'A roar: everything takes 0.8 and loses 5 morale.' },
    ],
    text: 'The trench has a mouth. It has been waiting for something to fall in.',
  },
  {
    id: 'tide_herald', name: 'Tide Herald', shape: 'bigherald', hp: 90, atk: 10, def: 6, spd: 8, move: 3, range: 2, evade: 12, brain: 'caster',
    passive: 'The tide rises every turn while it lives.',
    moves: [
      { name: 'Herald\'s Call', range: 3, shape: 'cross', power: 1.1, text: 'The sea answers: damage and a push.' },
      { name: 'Floodgate', range: 2, shape: 'single', power: 0, text: 'Floods a tile fully at once.' },
      { name: 'Proclamation', range: 0, shape: 'self', power: 0, text: 'Every foe gains 5 morale and 2 speed: the sea is winning.' },
    ],
    text: 'It speaks for the water, and the water has only one thing to say.',
  },
  {
    id: 'the_undertow', name: 'The Undertow', shape: 'bigundertow', hp: 140, atk: 12, def: 7, spd: 7, move: 3, range: 3, evade: 14, brain: 'chase',
    passive: 'Every turn the tide rises, and every third turn it rises twice.',
    moves: [
      { name: 'Drag', range: 3, shape: 'single', power: 1.2, text: 'Pulls a unit 2 tiles toward the deep and roots it.' },
      { name: 'Undertow', range: 2, shape: 'cross', power: 1.5, text: 'A great hand under a cross: 1.5 and shoves it down a terrace.' },
      { name: 'Hunger', range: 5, shape: 'all', power: 0.9, text: 'Everything is dragged a tile toward it.' },
    ],
    text: 'The last thing under the sea: the pull itself, given a shape.',
  },
];

export const FOE_BY_ID = new Map([...FOES, ...BOSSES].map((foe) => [foe.id, foe]));
