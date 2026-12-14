// The 56 skills, four per class. A skill is an order: it costs AP (from the unit's own pool),
// has a range in tiles, a shape, and a list of effects the battle engine applies in order.
// Effect kinds the engine knows:
//   damage  power x atk against the target's def (rollLow..rollHigh then crit roll)
//   heal    flat or power x atk restored to an ally
//   push    shove the target away from the caster (tiles); pull brings it closer
//   mark    the next hit on it gains 50% damage for `turns`
//   slow/haste  change the target's speed for `turns`
//   shield  absorb `value` damage before hp
//   guard   take `value` less damage for `turns`
//   splash  hit every foe within `radius` of the target for `power`
//   chain   hit up to `radius` more foes, each nearest to the last, at 60% power a link
//   terrainUp/terrainDown  raise or lower the target tile by `value` terraces
//   swap    exchange places with the target
//   dash    move to the nearest free tile beside the target
//   summon  bring the keeper's tidehound to a free tile beside the caster
//   cleanse remove debuffs; oil marks a tile (`value` turns, foes stepping in are slowed)
//   morale  change the caster's or target's side's morale
//   stun    the target loses its next turn; taunt the target must attack the caster
//   lifesteal  heal the caster for half the damage dealt
//   execute  bonus damage against a target under 35% hp
//   immune  the caster ignores drowning this turn
// target: foe, ally, self, tile; shape: single, line, cross, all.

export const SKILLS = [
  // Warden
  { id: 'warden_shove', name: 'Shove', classId: 'warden', ap: 1, range: 1, target: 'foe', shape: 'single', power: 1.0, effects: [{ kind: 'damage' }, { kind: 'push', value: 2 }], text: 'Hit for full power, then shove the foe 2 tiles: into water if you are lucky.' },
  { id: 'warden_bulwark', name: 'Bulwark', classId: 'warden', ap: 1, range: 1, target: 'foe', shape: 'single', power: 0.4, effects: [{ kind: 'damage' }, { kind: 'taunt', turns: 1 }, { kind: 'guard', value: 4, turns: 1 }], text: 'Provoke a foe; it must come at you, and you take 4 less damage next turn.' },
  { id: 'warden_guardbreak', name: 'Guardbreak', classId: 'warden', ap: 2, range: 1, target: 'foe', shape: 'single', power: 1.3, effects: [{ kind: 'damage' }, { kind: 'shieldbreak' }, { kind: 'stun', turns: 1 }], text: 'Heavy blow that strips its shield and costs it its next turn.' },
  { id: 'warden_laststand', name: 'Last Stand', classId: 'warden', ap: 2, range: 0, target: 'self', shape: 'single', power: 0, effects: [{ kind: 'guard', value: 8, turns: 2 }, { kind: 'heal', value: 10 }, { kind: 'immune', turns: 1 }], text: 'Brace: +8 guard for 2 turns, 10 hp back, no drowning this turn.' },
  // Tidecaller
  { id: 'tidecaller_surge', name: 'Surge', classId: 'tidecaller', ap: 1, range: 3, target: 'foe', shape: 'single', power: 1.1, effects: [{ kind: 'damage' }, { kind: 'pull', value: 1 }], text: 'A wave of water drags the foe one tile closer, toward the tide.' },
  { id: 'tidecaller_undertow', name: 'Undertow', classId: 'tidecaller', ap: 1, range: 3, target: 'foe', shape: 'single', power: 0.6, effects: [{ kind: 'damage' }, { kind: 'slow', value: 2, turns: 2 }], text: 'Grips the ankles: the foe is 2 slower for 2 turns.' },
  { id: 'tidecaller_brine', name: 'Brine', classId: 'tidecaller', ap: 2, range: 4, target: 'tile', shape: 'cross', power: 1.0, effects: [{ kind: 'damage' }, { kind: 'mark', turns: 2 }], text: 'A burst of salt across a cross of tiles; everything hit is marked.' },
  { id: 'tidecaller_lowtide', name: 'Low Tide', classId: 'tidecaller', ap: 2, range: 2, target: 'tile', shape: 'single', power: 0, effects: [{ kind: 'drain', value: 1 }], text: 'Pulls one terrace of water out of a tile for this round only.' },
  // Harpooner
  { id: 'harpooner_skewer', name: 'Skewer', classId: 'harpooner', ap: 1, range: 3, target: 'foe', shape: 'line', power: 1.0, effects: [{ kind: 'damage' }], text: 'A thrown harpoon down a straight line: it hits the first foe it meets.' },
  { id: 'harpooner_hook', name: 'Hook', classId: 'harpooner', ap: 1, range: 3, target: 'foe', shape: 'single', power: 0.7, effects: [{ kind: 'damage' }, { kind: 'pull', value: 2 }], text: 'Hook a foe and haul it 2 tiles in.' },
  { id: 'harpooner_barb', name: 'Barb', classId: 'harpooner', ap: 1, range: 2, target: 'foe', shape: 'single', power: 0.9, effects: [{ kind: 'damage' }, { kind: 'root', turns: 1 }], text: 'Barbs dig in: the foe cannot be pushed or move next turn.' },
  { id: 'harpooner_anchor', name: 'Anchor Shot', classId: 'harpooner', ap: 2, range: 4, target: 'foe', shape: 'single', power: 1.4, effects: [{ kind: 'damage' }, { kind: 'slow', value: 3, turns: 2 }], text: 'A heavy iron shot at long range: 1.4 power and 3 slow.' },
  // Duelist
  { id: 'duelist_feint', name: 'Feint', classId: 'duelist', ap: 1, range: 1, target: 'foe', shape: 'single', power: 0.8, effects: [{ kind: 'damage' }, { kind: 'mark', turns: 1 }], text: 'A light cut that leaves the foe open: the next hit deals 50% more.' },
  { id: 'duelist_riposte', name: 'Riposte', classId: 'duelist', ap: 1, range: 0, target: 'self', shape: 'single', power: 0, effects: [{ kind: 'counter', value: 1.0, turns: 1 }, { kind: 'guard', value: 3, turns: 1 }], text: 'Take the next hit and answer it at full power.' },
  { id: 'duelist_lunge', name: 'Lunge', classId: 'duelist', ap: 1, range: 2, target: 'foe', shape: 'single', power: 1.0, effects: [{ kind: 'damage' }, { kind: 'dash' }], text: 'Strike at 2 range and end beside the target.' },
  { id: 'duelist_finisher', name: 'Finisher', classId: 'duelist', ap: 2, range: 1, target: 'foe', shape: 'single', power: 1.5, effects: [{ kind: 'damage' }, { kind: 'execute' }], text: '1.5 power, and 2.5 against a marked or wounded foe.' },
  // Monk
  { id: 'monk_palm', name: 'Palm', classId: 'monk', ap: 1, range: 1, target: 'foe', shape: 'single', power: 0.9, effects: [{ kind: 'damage' }, { kind: 'push', value: 1 }], text: 'An open-hand strike that shoves the foe a tile back.' },
  { id: 'monk_flow', name: 'Flow', classId: 'monk', ap: 1, range: 0, target: 'self', shape: 'single', power: 0, effects: [{ kind: 'haste', value: 2, turns: 2 }, { kind: 'heal', value: 6 }], text: 'Find the current: +2 speed for 2 turns and 6 hp.' },
  { id: 'monk_breath', name: 'Breath', classId: 'monk', ap: 1, range: 0, target: 'self', shape: 'single', power: 0, effects: [{ kind: 'heal', value: 14 }, { kind: 'morale', value: 6 }], text: 'Settle your breathing: 14 hp and 6 morale.' },
  { id: 'monk_roundhouse', name: 'Roundhouse', classId: 'monk', ap: 2, range: 1, target: 'foe', shape: 'cross', power: 1.0, effects: [{ kind: 'damage' }, { kind: 'push', value: 1 }], text: 'A spinning sweep: every foe around you is hit and pushed.' },
  // Oracle
  { id: 'oracle_mend', name: 'Mend', classId: 'oracle', ap: 1, range: 2, target: 'ally', shape: 'single', power: 1.6, effects: [{ kind: 'heal' }, { kind: 'cleanse' }], text: 'Restore 1.6 x atk hp to an ally and clear its debuffs.' },
  { id: 'oracle_omen', name: 'Omen', classId: 'oracle', ap: 1, range: 3, target: 'foe', shape: 'single', power: 0.5, effects: [{ kind: 'damage' }, { kind: 'mark', turns: 2 }, { kind: 'slow', value: 2, turns: 1 }], text: 'A whispered doom: mark and slow one foe.' },
  { id: 'oracle_ward', name: 'Ward', classId: 'oracle', ap: 1, range: 2, target: 'ally', shape: 'single', power: 0, effects: [{ kind: 'shield', value: 12 }, { kind: 'guard', value: 2, turns: 2 }], text: 'A 12-point shield and +2 guard on an ally.' },
  { id: 'oracle_glimpse', name: 'Glimpse', classId: 'oracle', ap: 2, range: 0, target: 'self', shape: 'all', power: 0, effects: [{ kind: 'morale', value: 10 }, { kind: 'partyHaste', value: 1, turns: 1 }], text: 'The whole party gains 10 morale and 1 speed this turn.' },
  // Geomancer
  { id: 'geomancer_raise', name: 'Raise', classId: 'geomancer', ap: 1, range: 2, target: 'tile', shape: 'single', power: 0, effects: [{ kind: 'terrainUp', value: 1 }], text: 'Lift one terrace: a new high ground, or a wall against the tide.' },
  { id: 'geomancer_sink', name: 'Sink', classId: 'geomancer', ap: 1, range: 2, target: 'tile', shape: 'single', power: 0, effects: [{ kind: 'terrainDown', value: 1 }], text: 'Drop one terrace under a foe: the water reaches it sooner.' },
  { id: 'geomancer_stonefist', name: 'Stonefist', classId: 'geomancer', ap: 1, range: 2, target: 'foe', shape: 'single', power: 1.1, effects: [{ kind: 'damage' }, { kind: 'push', value: 1 }], text: 'A fist of packed sand: full hit and a shove.' },
  { id: 'geomancer_quake', name: 'Quake', classId: 'geomancer', ap: 2, range: 3, target: 'tile', shape: 'cross', power: 0.8, effects: [{ kind: 'damage' }, { kind: 'terrainDown', value: 1 }], text: 'Shakes a cross of tiles: damage, and each tile drops a terrace.' },
  // Smuggler
  { id: 'smuggler_knife', name: 'Knife', classId: 'smuggler', ap: 1, range: 1, target: 'foe', shape: 'single', power: 0.9, effects: [{ kind: 'damage' }, { kind: 'lifeward', value: 4 }], text: 'A quick cut that puts 4 morale in your pocket.' },
  { id: 'smuggler_smoke', name: 'Smoke', classId: 'smuggler', ap: 1, range: 1, target: 'tile', shape: 'single', power: 0, effects: [{ kind: 'oil', value: 2, evade: 25 }], text: 'A smoke bomb: foes in it are half-blind (+25 evade to you) for 2 turns.' },
  { id: 'smuggler_slip', name: 'Slip', classId: 'smuggler', ap: 1, range: 3, target: 'ally', shape: 'single', power: 0, effects: [{ kind: 'swap' }], text: 'Swap places with an ally across the board.' },
  { id: 'smuggler_loot', name: 'Loot', classId: 'smuggler', ap: 1, range: 1, target: 'foe', shape: 'single', power: 0.7, effects: [{ kind: 'damage' }, { kind: 'steal' }], text: 'Pick a foe\'s pocket: steal its shield and 3 speed for a turn.' },
  // Bulwark
  { id: 'bulwark_bash', name: 'Bash', classId: 'bulwark', ap: 1, range: 1, target: 'foe', shape: 'single', power: 1.0, effects: [{ kind: 'damage' }, { kind: 'stun', turns: 1 }], text: 'A shield to the jaw: the foe loses its next turn.' },
  { id: 'bulwark_wall', name: 'Wall', classId: 'bulwark', ap: 1, range: 1, target: 'ally', shape: 'single', power: 0, effects: [{ kind: 'guard', value: 6, turns: 2 }, { kind: 'shield', value: 8 }], text: 'Stand between: an ally gets +6 guard and an 8-point shield.' },
  { id: 'bulwark_anchorline', name: 'Anchor Line', classId: 'bulwark', ap: 1, range: 0, target: 'self', shape: 'single', power: 0, effects: [{ kind: 'grip', turns: 2 }, { kind: 'guard', value: 4, turns: 2 }], text: 'Grip the ground: nothing pushes you, and the line behind you holds.' },
  { id: 'bulwark_ram', name: 'Ram', classId: 'bulwark', ap: 2, range: 2, target: 'foe', shape: 'single', power: 1.2, effects: [{ kind: 'damage' }, { kind: 'push', value: 3 }], text: 'Charge: 3-tile shove, set up a chain push.' },
  // Lancer
  { id: 'lancer_thrust', name: 'Thrust', classId: 'lancer', ap: 1, range: 2, target: 'foe', shape: 'single', power: 1.0, effects: [{ kind: 'damage' }], text: 'Reach 2: a straight spear strike.' },
  { id: 'lancer_impale', name: 'Impale', classId: 'lancer', ap: 2, range: 2, target: 'foe', shape: 'line', power: 1.2, effects: [{ kind: 'damage' }, { kind: 'bleed', value: 3, turns: 2 }], text: 'Skewers the line: 1.2 power, plus 3 bleeding for 2 turns.' },
  { id: 'lancer_sweep', name: 'Sweep', classId: 'lancer', ap: 1, range: 1, target: 'foe', shape: 'cross', power: 0.8, effects: [{ kind: 'damage' }, { kind: 'push', value: 1 }], text: 'Low sweep: every foe beside you is hit and shoved.' },
  { id: 'lancer_brace', name: 'Brace', classId: 'lancer', ap: 1, range: 0, target: 'self', shape: 'single', power: 0, effects: [{ kind: 'counter', value: 1.2, turns: 1 }, { kind: 'guard', value: 4, turns: 1 }], text: 'Set the spear: answer the next hit at 1.2 power.' },
  // Stormwitch
  { id: 'stormwitch_arc', name: 'Arc', classId: 'stormwitch', ap: 1, range: 3, target: 'foe', shape: 'single', power: 1.0, effects: [{ kind: 'damage' }, { kind: 'chain', radius: 1 }], text: 'Lightning that leaps to the nearest other foe at 60%.' },
  { id: 'stormwitch_gale', name: 'Gale', classId: 'stormwitch', ap: 1, range: 3, target: 'tile', shape: 'cross', power: 0, effects: [{ kind: 'pushAway', value: 1 }], text: 'A gust from the centre of a cross: everything is shoved outward.' },
  { id: 'stormwitch_thunder', name: 'Thunder', classId: 'stormwitch', ap: 2, range: 4, target: 'foe', shape: 'single', power: 1.6, effects: [{ kind: 'damage' }, { kind: 'stun', turns: 1 }], text: 'One heavy bolt at 4 range: 1.6 power and a lost turn.' },
  { id: 'stormwitch_static', name: 'Static', classId: 'stormwitch', ap: 1, range: 2, target: 'foe', shape: 'single', power: 0.6, effects: [{ kind: 'damage' }, { kind: 'slow', value: 2, turns: 2 }, { kind: 'mark', turns: 1 }], text: 'A crawling charge: slow and mark.' },
  // Keeper
  { id: 'keeper_call', name: 'Call', classId: 'keeper', ap: 1, range: 2, target: 'tile', shape: 'single', power: 0, effects: [{ kind: 'summon' }], text: 'Bring the tidehound to a free tile beside that spot.' },
  { id: 'keeper_bond', name: 'Bond', classId: 'keeper', ap: 1, range: 3, target: 'ally', shape: 'single', power: 1.2, effects: [{ kind: 'heal' }, { kind: 'morale', value: 4 }], text: 'Share the bond: heal 1.2 x atk and 4 morale.' },
  { id: 'keeper_sting', name: 'Sting', classId: 'keeper', ap: 1, range: 2, target: 'foe', shape: 'single', power: 0.8, effects: [{ kind: 'damage' }, { kind: 'poison', value: 3, turns: 2 }], text: 'Send the hound: 0.8 power and 3 poison for 2 turns.' },
  { id: 'keeper_swarm', name: 'Swarm', classId: 'keeper', ap: 2, range: 2, target: 'foe', shape: 'cross', power: 0.9, effects: [{ kind: 'damage' }, { kind: 'slow', value: 1, turns: 2 }], text: 'The hound and a hundred crabs: hits a cross and slows it.' },
  // Alchemist
  { id: 'alchemist_flask', name: 'Flask', classId: 'alchemist', ap: 1, range: 3, target: 'tile', shape: 'single', power: 1.0, effects: [{ kind: 'damage' }, { kind: 'splash', radius: 1, power: 0.5 }], text: 'A thrown flask: full hit, half to every foe beside it.' },
  { id: 'alchemist_tonic', name: 'Tonic', classId: 'alchemist', ap: 1, range: 2, target: 'ally', shape: 'single', power: 1.0, effects: [{ kind: 'heal' }, { kind: 'cleanse' }, { kind: 'morale', value: 3 }], text: 'A bitter cure: heal, clear, and 3 morale.' },
  { id: 'alchemist_oil', name: 'Oil', classId: 'alchemist', ap: 1, range: 2, target: 'tile', shape: 'single', power: 0, effects: [{ kind: 'oil', value: 3, evade: 0, slow: 2 }], text: 'Slick oil on a tile: foes that enter it are slowed 2 for 3 turns.' },
  { id: 'alchemist_smoke', name: 'Choking Smoke', classId: 'alchemist', ap: 2, range: 3, target: 'tile', shape: 'cross', power: 0.7, effects: [{ kind: 'damage' }, { kind: 'blind', turns: 2 }], text: 'Thick smoke over a cross: damage, and foes are 20% easier to hit.' },
  // Revenant
  { id: 'revenant_drain', name: 'Drain', classId: 'revenant', ap: 1, range: 1, target: 'foe', shape: 'single', power: 0.9, effects: [{ kind: 'damage' }, { kind: 'lifesteal' }], text: 'Drink the wound: heal half the damage you deal.' },
  { id: 'revenant_wail', name: 'Wail', classId: 'revenant', ap: 1, range: 2, target: 'foe', shape: 'cross', power: 0.5, effects: [{ kind: 'damage' }, { kind: 'moraleDown', value: 6 }], text: 'A drowned cry: hits a cross and takes 6 morale from the enemy.' },
  { id: 'revenant_shroud', name: 'Shroud', classId: 'revenant', ap: 1, range: 0, target: 'self', shape: 'single', power: 0, effects: [{ kind: 'evadeUp', value: 25, turns: 1 }], text: 'Wraps in wet cloth: +25 evade this turn.' },
  { id: 'revenant_grasp', name: 'Grasp', classId: 'revenant', ap: 2, range: 2, target: 'foe', shape: 'single', power: 1.1, effects: [{ kind: 'damage' }, { kind: 'root', turns: 1 }, { kind: 'pull', value: 1 }, { kind: 'lifesteal' }], text: 'Cold fingers: root, drag in, and heal from the hit.' },
];

export const SKILL_BY_ID = new Map(SKILLS.map((skill) => [skill.id, skill]));

/** The four skills a class holds, in order. */
export function skillsOf(classId) {
  return SKILLS.filter((skill) => skill.classId === classId);
}
