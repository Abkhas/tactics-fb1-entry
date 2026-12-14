// Combat math. Every hit is rolled the same way and reported as a breakdown:
//   HIT  = 75 + attacker accuracy - target evade (clamped 5..100), rolled on d100
//   DMG  = atk x power x height bonus x terrain bonus - def, at least 1, then crit (150%) and
//          marks (+50%) and the low-hp / high-ground relics folded in
//   KILL = hp after DMG <= 0, with the overkill recorded
// The breakdown object is what the HUD shows after a swing, and what the shot scenes print.

import { hashSeed, createRandom } from './random.js';
import { statOf, hasBuff, absorbShield } from './units.js';
import { heightOf, unitCell } from './board.js';

/** Small deterministic roll: seeded from the battle seed, turn and a counter. */
export function roll(seed, counter, sides = 100) {
  const random = createRandom(hashSeed(`${seed}:${counter}`));
  return Math.floor(random() * sides) + 1;
}

/**
 * Resolve one attack. Returns the breakdown and mutates the target's hp (shield first).
 * attacker/target are units; cellTarget is where the target stands; bonus adds flat damage.
 */
export function resolveHit({ attacker, target, cellAttacker, cellTarget, power = 1, seed = 1, counter = 0, bonus = 0, critBonus = 0, hitBonus = 0, relicDmg = 0 }) {
  const acc = 75 + hitBonus + (attacker.accuracy ?? 0) - statOf(target, 'evade');
  const hitChance = Math.max(5, Math.min(100, acc));
  const hitRoll = roll(seed, counter);
  const breakdown = {
    attacker: attacker.name, defender: target.name,
    hitChance, hitRoll, hit: hitRoll <= hitChance,
    power, atk: statOf(attacker, 'atk'),
    height: 0, terrain: 0, def: statOf(target, 'def'),
    crit: false, mark: false, raw: 0, final: 0, shielded: 0, kill: false, overkill: 0,
  };
  if (!breakdown.hit) return breakdown;

  const heightDelta = cellAttacker && cellTarget ? heightOf(cellAttacker) - heightOf(cellTarget) : 0;
  breakdown.height = heightDelta > 0 ? Math.round(breakdown.atk * power * 0.12 * heightDelta) : 0;
  const wetBonus = cellTarget && cellTarget.water > 0 ? Math.round(breakdown.atk * power * 0.1) : 0;
  breakdown.terrain = wetBonus;
  let raw = Math.round(breakdown.atk * power) + breakdown.height + wetBonus + bonus + relicDmg;
  const critRoll = roll(seed, counter + 1);
  const critChance = 8 + critBonus;
  breakdown.crit = critRoll <= critChance;
  if (breakdown.crit) raw = Math.round(raw * 1.5);
  if (hasBuff(target, 'mark')) {
    raw = Math.round(raw * 1.5);
    breakdown.mark = true;
  }
  if (hasBuff(target, 'guard')) raw = Math.max(1, raw - target.buffs.guard.value);
  if (hasBuff(attacker, 'counterRoll')) raw = Math.round(raw * 1.0);
  breakdown.raw = raw;
  const final = Math.max(1, raw - breakdown.def);
  breakdown.final = final;
  const afterShield = absorbShield(target, final);
  breakdown.shielded = final - afterShield;
  target.hp -= afterShield;
  breakdown.kill = target.hp <= 0;
  breakdown.overkill = breakdown.kill ? -target.hp : 0;
  return breakdown;
}

/** One line for the log: `Warden hits Brinecrawler: HIT 62/100, DMG 9 (atk 7 x1.0 -def 1), KILL`. */
export function describeHit(b) {
  const hit = b.hit ? `HIT ${b.hitRoll}/${b.hitChance}` : `MISS ${b.hitRoll}/${b.hitChance}`;
  if (!b.hit) return `${b.attacker} swings at ${b.defender}: ${hit}`;
  const parts = [`atk ${b.atk} x${b.power.toFixed(1)}`];
  if (b.height) parts.push(`+${b.height} height`);
  if (b.terrain) parts.push(`+${b.terrain} wet`);
  if (b.crit) parts.push('crit');
  if (b.mark) parts.push('mark');
  parts.push(`-def ${b.def}`);
  if (b.shielded) parts.push(`(${b.shielded} shielded)`);
  const kill = b.kill ? `, KILL +${b.overkill}` : '';
  return `${b.attacker} hits ${b.defender}: ${hit}, DMG ${b.final} (${parts.join(', ')})${kill}`;
}

/** Morale from a hit: a kill lifts, a miss lowers a little. */
export function moraleFromHit(attacker, breakdown) {
  if (breakdown.kill) attacker.morale = Math.min(100, attacker.morale + 8);
  else if (!breakdown.hit) attacker.morale = Math.max(0, attacker.morale - 2);
  else attacker.morale = Math.min(100, attacker.morale + 1);
}
