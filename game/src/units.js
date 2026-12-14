// Units: the party you bring and the sea's foes. A unit has its stat line, a team, and a bag
// of temporary buffs and debuffs (marks, slows, shields, guards, roots, burns). Buffs tick down
// at the end of their owner's side's round.

import { CLASS_BY_ID, CLASSES } from './data/classes.js';
import { skillsOf } from './data/skills.js';
import { FOE_BY_ID } from './data/foes.js';

let nextId = 1;

export function resetIds() {
  nextId = 1;
}

function baseUnit(overrides) {
  return {
    id: `u${nextId++}`,
    name: 'Unit',
    team: 'player',
    shape: 'shield',
    color: '#888',
    maxHp: 10, hp: 10,
    atk: 3, def: 1, spd: 5, move: 3, range: 1, evade: 0,
    maxAp: 2, ap: 2, morale: 50,
    skills: [],
    buffs: {},
    kills: 0,
    moved: false,
    acted: false,
    ...overrides,
  };
}

/** A party unit from a class (level scales its stats: the campaign's later chapters bring more). */
export function makePlayerUnit(classId, level = 1) {
  const cls = CLASS_BY_ID.get(classId) ?? CLASSES[0];
  const scale = 1 + (level - 1) * 0.12;
  return baseUnit({
    name: cls.name,
    classId: cls.id,
    team: 'player',
    shape: cls.shape,
    color: cls.color,
    maxHp: Math.round(cls.hp * scale), hp: Math.round(cls.hp * scale),
    atk: Math.round(cls.atk * scale), def: cls.def + Math.floor(level / 2),
    spd: cls.spd, move: cls.move, range: 1, evade: cls.evade,
    maxAp: cls.maxAp, ap: cls.maxAp, morale: 50,
    skills: skillsOf(cls.id).map((skill) => skill.id),
    level,
  });
}

/** An enemy unit from a foe or boss stat line. Bosses carry their `moves` as skills. */
export function makeFoeUnit(foeId, level = 1) {
  const foe = FOE_BY_ID.get(foeId);
  if (!foe) return makePlayerUnit(CLASSES[0].id);
  const scale = 1 + (level - 1) * 0.1;
  const isBoss = Array.isArray(foe.moves);
  return baseUnit({
    name: foe.name,
    foeId: foe.id,
    team: 'enemy',
    shape: foe.shape,
    color: isBoss ? '#7a2f4f' : '#4f6f7a',
    maxHp: Math.round(foe.hp * scale), hp: Math.round(foe.hp * scale),
    atk: Math.round(foe.atk * scale), def: foe.def, spd: foe.spd, move: foe.move,
    range: foe.range, evade: foe.evade, maxAp: isBoss ? 3 : 1, ap: isBoss ? 3 : 1,
    morale: 50,
    skills: isBoss ? foe.moves.map((move, index) => `${foe.id}:${index}`) : [],
    isBoss, boss: foe, brain: foe.brain, passive: foe.passive ?? '',
    telegraph: null,
    level,
  });
}

/** Whether a buff of a kind is active. */
export function hasBuff(unit, kind) {
  return (unit.buffs[kind]?.turns ?? 0) > 0;
}

/** Add or refresh a buff. `turns` counts that side's rounds. */
export function addBuff(unit, kind, value, turns = 1) {
  unit.buffs[kind] = { value, turns };
}

/** Damage after shield: shields absorb first and are spent. */
export function absorbShield(unit, amount) {
  const shield = unit.buffs.shield;
  if (!shield) return amount;
  const taken = Math.min(shield.value, amount);
  shield.value -= taken;
  if (shield.value <= 0) delete unit.buffs.shield;
  return amount - taken;
}

/** Effective stats with buffs folded in. */
export function statOf(unit, stat) {
  let value = unit[stat] ?? 0;
  const b = unit.buffs;
  if (stat === 'spd') {
    value += b.haste?.value ?? 0;
    value -= b.slow?.value ?? 0;
  }
  if (stat === 'evade') {
    value += b.evadeUp?.value ?? 0;
    value += b.blind?.value ?? 0;
  }
  if (stat === 'atk') {
    if (b.mark) value = Math.round(value * 1.2);
    if (b.weak) value = Math.round(value * 0.9);
  }
  return value;
}

/** Tick buffs down for one side; expired ones are removed. */
export function tickBuffs(unit, events) {
  for (const [kind, buff] of Object.entries(unit.buffs)) {
    buff.turns -= 1;
    if (buff.turns <= 0) {
      delete unit.buffs[kind];
      events.push({ type: 'buff', unit, text: `${unit.name}'s ${kind} fades.` });
    }
  }
  if (hasBuff(unit, 'poison')) {
    const poison = unit.buffs.poison;
    unit.hp -= poison.value;
    events.push({ type: 'hurt', unit, amount: poison.value, text: `${unit.name} takes ${poison.value} poison.` });
  }
  if (hasBuff(unit, 'burn')) {
    const burn = unit.buffs.burn;
    unit.hp -= burn.value;
    events.push({ type: 'hurt', unit, amount: burn.value, text: `${unit.name} burns for ${burn.value}.` });
  }
}

export function isAlive(unit) {
  return unit.hp > 0;
}

/** Turn order for a round: fastest first, ties to the player. */
export function turnOrder(units) {
  return [...units].filter(isAlive).sort((a, b) => statOf(b, 'spd') - statOf(a, 'spd') || (a.team === 'player' ? -1 : 1));
}
