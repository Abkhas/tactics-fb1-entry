// The 14 classes a player fields. Each carries four skills (see skills.js), a silhouette the
// renderer draws, and base stats: hp, atk, def, spd (turn order), move (tiles a move order
// covers), evade (percent taken off an attacker's hit), and maxAp (orders' AP pool each turn).

export const CLASSES = [
  {
    id: 'warden', name: 'Warden', role: 'Bulwark', shape: 'shield',
    hp: 52, atk: 7, def: 7, spd: 5, move: 3, evade: 5, maxAp: 2,
    skills: ['warden_shove', 'warden_bulwark', 'warden_guardbreak', 'warden_laststand'],
    color: '#d9822b', text: 'Front-line holder. Taunts the tide, shrugs off the first hit.',
  },
  {
    id: 'tidecaller', name: 'Tidecaller', role: 'Caster', shape: 'orb',
    hp: 32, atk: 10, def: 3, spd: 6, move: 3, evade: 8, maxAp: 2,
    skills: ['tidecaller_surge', 'tidecaller_undertow', 'tidecaller_brine', 'tidecaller_lowtide'],
    color: '#1f9bd1', text: 'Reads the water. Pulls foes into the flood and speeds allies.',
  },
  {
    id: 'harpooner', name: 'Harpooner', role: 'Ranged', shape: 'spear',
    hp: 36, atk: 9, def: 4, spd: 6, move: 3, evade: 6, maxAp: 2,
    skills: ['harpooner_skewer', 'harpooner_hook', 'harpooner_barb', 'harpooner_anchor'],
    color: '#c26a2f', text: 'Long reach. Hooks a foe out of formation, roots the fast ones.',
  },
  {
    id: 'duelist', name: 'Duelist', role: 'Skirmisher', shape: 'blade',
    hp: 34, atk: 10, def: 4, spd: 9, move: 4, evade: 12, maxAp: 2,
    skills: ['duelist_feint', 'duelist_riposte', 'duelist_lunge', 'duelist_finisher'],
    color: '#d14b6b', text: 'Fast and precise. Marks a target, then finishes what it marked.',
  },
  {
    id: 'monk', name: 'Monk', role: 'Brawler', shape: 'fist',
    hp: 42, atk: 8, def: 5, spd: 7, move: 4, evade: 10, maxAp: 2,
    skills: ['monk_palm', 'monk_flow', 'monk_breath', 'monk_roundhouse'],
    color: '#e0a12b', text: 'Moves like water. Shoves, dashes, breathes, sweeps.',
  },
  {
    id: 'oracle', name: 'Oracle', role: 'Support', shape: 'bell',
    hp: 30, atk: 7, def: 3, spd: 5, move: 3, evade: 8, maxAp: 2,
    skills: ['oracle_mend', 'oracle_omen', 'oracle_ward', 'oracle_glimpse'],
    color: '#8a63c9', text: 'Sees what comes. Heals, shields, and lifts the whole line.',
  },
  {
    id: 'geomancer', name: 'Geomancer', role: 'Shaper', shape: 'tome',
    hp: 36, atk: 8, def: 4, spd: 5, move: 3, evade: 6, maxAp: 2,
    skills: ['geomancer_raise', 'geomancer_sink', 'geomancer_stonefist', 'geomancer_quake'],
    color: '#7a8b3c', text: 'Builds and breaks terraces: the only class that changes the tide line.',
  },
  {
    id: 'smuggler', name: 'Smuggler', role: 'Trickster', shape: 'knife',
    hp: 34, atk: 8, def: 3, spd: 10, move: 5, evade: 14, maxAp: 2,
    skills: ['smuggler_knife', 'smuggler_smoke', 'smuggler_slip', 'smuggler_loot'],
    color: '#4b8f6b', text: 'Slips through gaps. Swaps allies, hides in smoke, steals morale.',
  },
  {
    id: 'bulwark', name: 'Bulwark', role: 'Guardian', shape: 'wall',
    hp: 58, atk: 6, def: 9, spd: 4, move: 3, evade: 4, maxAp: 2,
    skills: ['bulwark_bash', 'bulwark_wall', 'bulwark_anchorline', 'bulwark_ram'],
    color: '#5d6d94', text: 'Immovable. Grips the ground so no push moves it or the line behind.',
  },
  {
    id: 'lancer', name: 'Lancer', role: 'Reach', shape: 'lance',
    hp: 40, atk: 9, def: 5, spd: 6, move: 3, evade: 7, maxAp: 2,
    skills: ['lancer_thrust', 'lancer_impale', 'lancer_sweep', 'lancer_brace'],
    color: '#b05d3b', text: 'Two-tile reach. Impales the front rank before it closes.',
  },
  {
    id: 'stormwitch', name: 'Stormwitch', role: 'Blaster', shape: 'wand',
    hp: 30, atk: 11, def: 2, spd: 8, move: 3, evade: 9, maxAp: 2,
    skills: ['stormwitch_arc', 'stormwitch_gale', 'stormwitch_thunder', 'stormwitch_static'],
    color: '#6a5acd', text: 'Calls the weather down. Splashes, gusts, and a thunderclap.',
  },
  {
    id: 'keeper', name: 'Keeper', role: 'Summoner', shape: 'claw',
    hp: 34, atk: 7, def: 4, spd: 5, move: 3, evade: 8, maxAp: 2,
    skills: ['keeper_call', 'keeper_bond', 'keeper_sting', 'keeper_swarm'],
    color: '#2f8f74', text: 'Keeps a tidehound at her side and mends it between fights.',
  },
  {
    id: 'alchemist', name: 'Alchemist', role: 'Utility', shape: 'flask',
    hp: 32, atk: 8, def: 3, spd: 7, move: 3, evade: 9, maxAp: 2,
    skills: ['alchemist_flask', 'alchemist_tonic', 'alchemist_oil', 'alchemist_smoke'],
    color: '#3c9f8c', text: 'Bottles the sea. Burns clusters, cures the line, oils the ground.',
  },
  {
    id: 'revenant', name: 'Revenant', role: 'Drainer', shape: 'scythe',
    hp: 44, atk: 9, def: 4, spd: 5, move: 3, evade: 7, maxAp: 2,
    skills: ['revenant_drain', 'revenant_wail', 'revenant_shroud', 'revenant_grasp'],
    color: '#53507a', text: 'Something drowned that came back. Drinks life, wails, grips.',
  },
];

export const CLASS_BY_ID = new Map(CLASSES.map((entry) => [entry.id, entry]));
