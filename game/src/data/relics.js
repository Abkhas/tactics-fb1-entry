// Relics: 36 passives a run can pick up from a victory's choice. Each has a `hook` the battle
// engine reads at a fixed point (see the hooks list below) and a value.
// Hooks: hitBonus, critBonus, dmgBonus, killHeal, killMorale, splashAll, lowHpBonus, firstHitFree,
// apGainOnKill, apGainOnStart, moveBonus, pushBonus, drownBonus, tideSlow, shieldStart,
// guardStart, evadeStart, moraleStart, healBonus, markBonus, counter, executeLine, goldGain,
// xpGain, rangedBonus, meleeBonus, highGroundBonus, wetBonus, bossDmg, waterWalk, chainBonus,
// moraleTurn, lastStand, overload, echo.

export const RELICS = [
  { id: 'drowned_lantern', name: 'Drowned Lantern', hook: 'hitBonus', value: 5, rarity: 1, text: '+5 hit chance: the light does not go out under water.' },
  { id: 'salt_compass', name: 'Salt Compass', hook: 'moveBonus', value: 1, rarity: 1, text: '+1 move on every move order.' },
  { id: 'pearl_of_tides', name: 'Pearl of Tides', hook: 'tideSlow', value: 1, rarity: 3, text: 'The tide rises one terrace slower, once every three turns.' },
  { id: 'harpoon_charm', name: 'Harpoon Charm', hook: 'pushBonus', value: 1, rarity: 2, text: 'Every push moves its target 1 tile further.' },
  { id: 'barnacle_gauntlet', name: 'Barnacle Gauntlet', hook: 'dmgBonus', value: 2, rarity: 1, text: '+2 damage on every hit.' },
  { id: 'gullwing_feather', name: 'Gullwing Feather', hook: 'evadeStart', value: 8, rarity: 1, text: '+8 evade for every unit at the start of a battle.' },
  { id: 'tide_glass', name: 'Tide Glass', hook: 'critBonus', value: 8, rarity: 2, text: '+8% critical chance.' },
  { id: 'shell_armor', name: 'Shell Armor', hook: 'guardStart', value: 3, rarity: 1, text: '+3 guard for every unit at the start of a battle.' },
  { id: 'kelp_crown', name: 'Kelp Crown', hook: 'healBonus', value: 0.25, rarity: 2, text: 'Heals restore 25% more.' },
  { id: 'whalebone_totem', name: 'Whalebone Totem', hook: 'moraleStart', value: 10, rarity: 2, text: 'Every battle starts with 10 more morale.' },
  { id: 'current_ring', name: 'Current Ring', hook: 'apGainOnStart', value: 1, rarity: 3, text: '+1 AP on each unit\'s first turn.' },
  { id: 'crab_claw', name: 'Crab Claw', hook: 'meleeBonus', value: 0.15, rarity: 1, text: 'Melee hits deal 15% more.' },
  { id: 'longshot_sight', name: 'Longshot Sight', hook: 'rangedBonus', value: 0.15, rarity: 1, text: 'Hits from 2 or more tiles away deal 15% more.' },
  { id: 'reef_crown', name: 'Reef Crown', hook: 'highGroundBonus', value: 0.15, rarity: 2, text: 'Each terrace of height advantage adds 15% more damage.' },
  { id: 'brine_lens', name: 'Brine Lens', hook: 'wetBonus', value: 0.2, rarity: 2, text: '20% more damage against foes standing in water.' },
  { id: 'murkscale', name: 'Murkscale', hook: 'drownBonus', value: 3, rarity: 2, text: 'Drowning damage you cause (by pushing into water) is 3 higher.' },
  { id: 'leech_seal', name: 'Leech Seal', hook: 'killHeal', value: 6, rarity: 2, text: 'Heal 6 for every foe you kill.' },
  { id: 'trophy_string', name: 'Trophy String', hook: 'killMorale', value: 4, rarity: 1, text: '+4 morale for every foe you kill.' },
  { id: 'swift_anklet', name: 'Swift Anklet', hook: 'firstHitFree', value: 1, rarity: 3, text: 'The first skill each unit uses in a battle costs no AP.' },
  { id: 'ember_vial', name: 'Ember Vial', hook: 'splashAll', value: 0.35, rarity: 2, text: 'Single-target damage splashes 35% to foes beside the target.' },
  { id: 'gloom_pearl', name: 'Gloom Pearl', hook: 'markBonus', value: 0.5, rarity: 2, text: 'Marked foes take 50% more instead of 50%: stacks to double.' },
  { id: 'duelist_sigil', name: 'Duelist Sigil', hook: 'counter', value: 0.5, rarity: 3, text: 'Every unit counters the first hit it takes each battle at 50%.' },
  { id: 'foam_boots', name: 'Foam Boots', hook: 'waterWalk', value: 1, rarity: 3, text: 'Your units never take drowning damage.' },
  { id: 'storm_bead', name: 'Storm Bead', hook: 'chainBonus', value: 1, rarity: 2, text: 'Chain and splash skills reach 1 more foe.' },
  { id: 'moon_urn', name: 'Moon Urn', hook: 'moraleTurn', value: 3, rarity: 1, text: '+3 morale at the start of each of your rounds.' },
  { id: 'iron_rosary', name: 'Iron Rosary', hook: 'lastStand', value: 0.3, rarity: 3, text: 'A unit under 30% hp deals 30% more and takes 20% less.' },
  { id: 'kapok_charm', name: 'Kapok Charm', hook: 'apGainOnKill', value: 1, rarity: 2, text: '+1 AP when a kill is made.' },
  { id: 'fog_gong', name: 'Fog Gong', hook: 'overload', value: 1, rarity: 2, text: 'The first foe to enter water each round takes double drowning damage.' },
  { id: 'salt_lantern', name: 'Salt Lantern', hook: 'shieldStart', value: 6, rarity: 1, text: 'Every unit starts a battle with a 6-point shield.' },
  { id: 'wreck_dagger', name: 'Wreck Dagger', hook: 'executeLine', value: 0.35, rarity: 2, text: 'Damage is 40% higher against foes under 35% hp.' },
  { id: 'tide_chime', name: 'Tide Chime', hook: 'lowHpBonus', value: 0.2, rarity: 1, text: 'Units under half hp deal 20% more.' },
  { id: 'barnacle_coin', name: 'Barnacle Coin', hook: 'goldGain', value: 30, rarity: 1, text: '+30% gold from a victory.' },
  { id: 'scribe_quill', name: 'Scribe Quill', hook: 'xpGain', value: 0.2, rarity: 1, text: '+20% experience from a victory.' },
  { id: 'boss_fang', name: 'Boss Fang', hook: 'bossDmg', value: 0.15, rarity: 2, text: '+15% damage against bosses.' },
  { id: 'echo_shell', name: 'Echo Shell', hook: 'echo', value: 0.4, rarity: 3, text: 'Once a battle, a second order repeats at 40% power.' },
  { id: 'anchor_heart', name: 'Anchor Heart', hook: 'apGainOnStart', value: 2, rarity: 3, text: 'A unit that has not moved gains +2 AP.' },
];

export const RELIC_BY_ID = new Map(RELICS.map((relic) => [relic.id, relic]));

// Runes: 28 engravings a class's skill can carry to change what it does. `apply` is a small
// function the battle engine calls around the skill, given (battle, caster, target, skill).
export const RUNES = [
  { id: 'plain', name: 'Plain', modifier: {}, rarity: 1, text: 'No engraving: the skill as it is written.' },
  { id: 'reach', name: 'Reach', modifier: { range: 1 }, rarity: 1, text: '+1 range.' },
  { id: 'wide', name: 'Wide', modifier: { radius: 1 }, rarity: 2, text: 'Splash and cross skills cover 1 more tile.' },
  { id: 'keen', name: 'Keen', modifier: { hit: 10 }, rarity: 1, text: '+10 hit chance on this skill.' },
  { id: 'sure', name: 'Sure', modifier: { neverMiss: true }, rarity: 3, text: 'This skill never misses.' },
  { id: 'heavy', name: 'Heavy', modifier: { power: 0.2, ap: 1 }, rarity: 2, text: '+0.2 power, costs 1 more AP.' },
  { id: 'cheap', name: 'Cheap', modifier: { ap: -1, power: -0.2 }, rarity: 2, text: 'Costs 1 less AP, -0.2 power.' },
  { id: 'burst', name: 'Burst', modifier: { splash: 0.5 }, rarity: 2, text: 'Splashes 50% to foes beside the target.' },
  { id: 'siphon', name: 'Siphon', modifier: { lifesteal: true }, rarity: 2, text: 'Heal for half the damage dealt.' },
  { id: 'recoil', name: 'Recoil', modifier: { recoil: 0.25 }, rarity: 1, text: 'Take 25% of your own damage back.' },
  { id: 'swift', name: 'Swift', modifier: { afterHaste: 1 }, rarity: 2, text: 'After the skill, +1 speed for 2 turns.' },
  { id: 'grim', name: 'Grim', modifier: { morale: 4 }, rarity: 1, text: '+4 morale when the skill lands.' },
  { id: 'frost', name: 'Frost', modifier: { slow: 1 }, rarity: 2, text: 'Slow the target by 1 for 1 turn.' },
  { id: 'ember', name: 'Ember', modifier: { burn: 2 }, rarity: 2, text: 'Burn the target for 2 for 2 turns.' },
  { id: 'thunder', name: 'Thunder', modifier: { chain: 1 }, rarity: 3, text: 'The hit chains to one more foe at 60%.' },
  { id: 'echo', name: 'Echo', modifier: { repeat: 0.3 }, rarity: 3, text: 'Repeats at 30% power on the same target.' },
  { id: 'mirror', name: 'Mirror', modifier: { bounce: true }, rarity: 3, text: 'Bounces the hit back to the attacker when you are hit this turn.' },
  { id: 'tide', name: 'Tide', modifier: { tidePush: 1 }, rarity: 2, text: 'Pushes the target 1 toward the nearest water.' },
  { id: 'root', name: 'Root', modifier: { root: 1 }, rarity: 2, text: 'Root the target for 1 turn.' },
  { id: 'bless', name: 'Bless', modifier: { heal: 0.3 }, rarity: 1, text: 'Also heals an ally beside the target for 30%.' },
  { id: 'curse', name: 'Curse', modifier: { mark: 1 }, rarity: 2, text: 'Marks the target for 1 turn.' },
  { id: 'cleanse', name: 'Cleanse', modifier: { cleanse: true }, rarity: 1, text: 'Clears the target\'s debuffs if it is an ally.' },
  { id: 'fortify', name: 'Fortify', modifier: { guard: 3 }, rarity: 1, text: 'The caster gains +3 guard for a turn.' },
  { id: 'haste', name: 'Haste', modifier: { allyHaste: 1 }, rarity: 2, text: 'An ally beside the caster gains +1 speed.' },
  { id: 'lure', name: 'Lure', modifier: { pull: 1 }, rarity: 2, text: 'Pulls the target 1 tile closer.' },
  { id: 'shatter', name: 'Shatter', modifier: { shieldbreak: true }, rarity: 2, text: 'Strips the target\'s shield first.' },
  { id: 'gild', name: 'Gild', modifier: { gold: 5 }, rarity: 1, text: '+5 gold for each kill this skill makes.' },
  { id: 'fervor', name: 'Fervor', modifier: { apOnKill: 1 }, rarity: 3, text: 'Refunds 1 AP when this skill kills.' },
];

export const RUNE_BY_ID = new Map(RUNES.map((rune) => [rune.id, rune]));

// Edicts: 24 modifiers on a run, declared before a battle or offered between them. `kind` is
// `good` (helps you), `bad` (helps the sea) or `odd` (both).
export const EDICTS = [
  { id: 'fresh_tide', name: 'Fresh Tide', kind: 'good', text: 'The tide starts one terrace lower.' },
  { id: 'narrow_channel', name: 'Narrow Channel', kind: 'good', text: 'Enemies start 10% weaker.' },
  { id: 'rich_wreck', name: 'Rich Wreck', kind: 'good', text: '+50% gold this run.' },
  { id: 'long_dawn', name: 'Long Dawn', kind: 'good', text: '+1 AP on every unit\'s first turn.' },
  { id: 'kind_water', name: 'Kind Water', kind: 'good', text: 'Drowning damage is halved.' },
  { id: 'quick_study', name: 'Quick Study', kind: 'good', text: '+50% experience.' },
  { id: 'sure_footing', name: 'Sure Footing', kind: 'good', text: 'Pushes against you move you 1 tile less.' },
  { id: 'extra_supply', name: 'Extra Supply', kind: 'good', text: 'Start the run with 2 relics more.' },
  { id: 'iron_moon', name: 'Iron Moon', kind: 'bad', text: 'The tide rises every 2 turns, not 3.' },
  { id: 'hungry_sea', name: 'Hungry Sea', kind: 'bad', text: 'Drowning damage +4.' },
  { id: 'thorn_reef', name: 'Thorn Reef', kind: 'bad', text: 'Every thorn tile deals 3 more.' },
  { id: 'thin_air', name: 'Thin Air', kind: 'bad', text: 'Every unit starts with 20% less hp.' },
  { id: 'greedy_tide', name: 'Greedy Tide', kind: 'bad', text: 'Enemies start 15% stronger.' },
  { id: 'blind_fog', name: 'Blind Fog', kind: 'bad', text: '-10 hit chance for your units.' },
  { id: 'brittle_bones', name: 'Brittle Bones', kind: 'bad', text: 'Salt Flats crumble after one flood.' },
  { id: 'double_brine', name: 'Double Brine', kind: 'bad', text: 'Bosses act twice as often in their finale.' },
  { id: 'no_shrine', name: 'No Shrine', kind: 'bad', text: 'Sacred tiles no longer lift morale.' },
  { id: 'heavy_air', name: 'Heavy Air', kind: 'bad', text: 'Every unit is 1 slower.' },
  { id: 'mirror_tide', name: 'Mirror Tide', kind: 'odd', text: 'The tide starts one higher and rises one slower.' },
  { id: 'blood_moon', name: 'Blood Moon', kind: 'odd', text: 'All damage +25%, both sides.' },
  { id: 'fragile_ground', name: 'Fragile Ground', kind: 'odd', text: 'Every tile floods one terrace sooner, but terraces crumble after two floods.' },
  { id: 'glass_cannon', name: 'Glass Cannon', kind: 'odd', text: 'Your units deal +30% and take +30%.' },
  { id: 'moon_tithe', name: 'Moon Tithe', kind: 'odd', text: 'Halve gold; double experience.' },
  { id: 'still_water', name: 'Still Water', kind: 'odd', text: 'The tide never rises, but bosses gain a shield each turn.' },
];

export const EDICT_BY_ID = new Map(EDICTS.map((edict) => [edict.id, edict]));
