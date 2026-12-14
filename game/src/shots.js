// The shot scenes, used by the competition's screenshot harness and by ?shot= URLs:
//   cover     a bright boss battle: the boss telegraphing a move, priced orders in the
//             footer, and a log with real HIT/DMG/KILL lines from three kills
//   combo     a mid-battle board with a chain push mid-combo and the HIT/DMG/KILL log
//   campaign  the campaign map screen with the 8 chapters and their medals
//   victory   the victory screen with medals, relics and the run's tally
//   defeat    the defeat screen after a lost battle
// Each scene builds a battle, plays a fixed script of orders, and hands it to the renderer.

import { Battle } from './battle.js';
import { isWalkable, riseTide } from './board.js';
import { MAP_BY_ID, CAMPAIGN } from './data/maps.js';
import { MEDALS } from './data/medals.js';
import { RELICS } from './data/relics.js';
import { SKILL_BY_ID } from './data/skills.js';
import { createRandom, hashSeed } from './random.js';
import { gridDistance } from './iso.js';

export const SHOTS = ['cover', 'combo', 'campaign', 'victory', 'defeat'];

/** Put `unit` on a free walkable cell `min`..`max` tiles from `target`, nearest its old cell. */
function standNear(battle, unit, target, min = 1, max = 1) {
  const to = battle.cellOf(target);
  const from = battle.cellOf(unit);
  if (!to || !from) return false;
  const spots = battle.board.cells
    .filter((c) => c.unit === null && isWalkable(c))
    .filter((c) => gridDistance(c, to) >= min && gridDistance(c, to) <= max)
    .sort((a, b) => gridDistance(a, from) - gridDistance(b, from));
  if (!spots[0]) return false;
  from.unit = null;
  spots[0].unit = unit;
  return true;
}

/** Resolve `unit`'s order on `cell` through the engine, but keep the turn: a scene, not a turn. */
function order(battle, unit, skillId, cell) {
  const skill = SKILL_BY_ID.get(skillId);
  if (!skill || !cell || !unit) return false;
  const events = [];
  battle.applySkill(unit, skill, cell, events);
  events.forEach((e) => battle.push(e));
  battle.push({ type: 'skill', unit, skill, text: `${unit.name} uses ${skill.name}.` });
  return true;
}

/** Weaken `foe` to one point, then hit it with `unit`'s simplest order: a real HIT/DMG/KILL
 *  log line. A miss leaves it alive, so the order is repeated until the kill lands. */
function finish(battle, unit, foe) {
  if (!foe || !unit) return false;
  const skill = unit.skills.map((id) => SKILL_BY_ID.get(id)).find((s) => s?.target === 'foe' && s.shape === 'single') ?? SKILL_BY_ID.get(unit.skills[0]);
  if (!skill) return false;
  foe.hp = 1;
  standNear(battle, unit, foe, 1, skill.range);
  for (let tries = 0; tries < 5 && foe.hp > 0; tries += 1) order(battle, unit, skill.id, battle.cellOf(foe));
  return foe.hp <= 0;
}

/** Hand the turn to `unit` with a full AP bar, so the footer shows its priced orders. */
function lead(battle, unit) {
  battle.active = unit;
  battle.turnIndex = Math.max(0, battle.order.indexOf(unit));
  unit.ap = unit.maxAp;
  unit.acted = false;
  unit.moved = false;
  battle.push({ type: 'turn', unit, text: `Your turn: ${unit.name}.` });
}

/** The cover: a bright boss fight, the tide risen, the boss telegraphing, three kills. */
export function coverScene() {
  const battle = new Battle(MAP_BY_ID.get('coral_queen_court'), { seed: 4, level: 3 });
  // Real tide rises, so the water on the board is the board's own.
  for (let i = 0; i < 6 && battle.board.tide < 3; i += 1) riseTide(battle.board, []);
  const boss = battle.boss;
  if (boss?.boss?.moves?.length) boss.telegraph = boss.boss.moves[0];
  // Three real kills: each one leaves its HIT/DMG/KILL line and raises the combo. The
  // Warden does not strike, so the leading unit's AP bar is its own full one.
  for (const unit of battle.players.slice(1)) {
    if (battle.kills >= 3) break;
    finish(battle, unit, battle.enemies.find((u) => !u.isBoss && u.hp > 0));
  }
  lead(battle, battle.players[0]);
  return battle;
}

/** Build the combo scene: Tidebreak Shoals, party pushed north, a chain in progress. */
export function comboScene() {
  const battle = new Battle(MAP_BY_ID.get('tidebreak_shoals'), { seed: 21, level: 2 });
  // A scripted turn: foes are drawn into reach, the Warden shoves one into the next,
  // then the Tidecaller surges the other.
  const warden = battle.players.find((u) => u.classId === 'warden');
  const caller = battle.players.find((u) => u.classId === 'tidecaller');
  const wardenCell = battle.cellOf(warden);
  const dist = (c) => Math.abs(c.x - wardenCell.x) + Math.abs(c.y - wardenCell.y);
  const near = wardenCell
    ? [...battle.board.cells].filter((c) => c.unit === null && isWalkable(c)).sort((a, b) => dist(a) - dist(b))
    : [];
  battle.enemies.slice(0, 2).forEach((foe, i) => {
    const from = battle.cellOf(foe);
    const spot = near[i * 2];
    if (from && spot) { from.unit = null; spot.unit = foe; }
  });
  const foe = battle.enemies[0];
  const second = battle.enemies[1];
  if (warden && foe) order(battle, warden, 'warden_shove', battle.cellOf(foe));
  if (caller && second) order(battle, caller, 'tidecaller_surge', battle.cellOf(second));
  battle.checkEnd();
  // More real kills until the combo is 3, so the combo shown is the combo the log earned.
  // The last foe is left standing: the battle is mid-fight, not over.
  for (const unit of battle.players) {
    if (battle.combo >= 3 || battle.enemies.length <= 1) break;
    finish(battle, unit, battle.enemies.find((u) => u.hp > 0));
  }
  // The tide mid-rise: real rises, so the water is the board's own.
  for (let i = 0; i < 6 && battle.board.tide < 2; i += 1) riseTide(battle.board, []);
  lead(battle, warden ?? battle.players[0]);
  return battle;
}

/** The campaign screen's data: chapters and their maps, with a few medals earned. */
export function campaignScene() {
  const random = createRandom(hashSeed('campaign-shot'));
  const chapters = [];
  for (let ch = 1; ch <= 8; ch += 1) {
    const maps = CAMPAIGN.filter((m) => m.chapter === ch);
    chapters.push({ chapter: ch, maps, cleared: ch < 5 ? maps.length : ch === 5 ? 2 : 0, locked: ch > 5 });
  }
  const earned = MEDALS.slice(0, 5).map((m) => m.id);
  return { chapters, medals: MEDALS, earned, relics: RELICS.slice(0, 4), random };
}

/** The defeat screen: a lost battle on the shoals, the party down, the tide over the reef. */
export function defeatScene() {
  const battle = new Battle(MAP_BY_ID.get('tidebreak_shoals'), { seed: 9, level: 1 });
  for (let i = 0; i < 9 && battle.board.tide < 3; i += 1) riseTide(battle.board, []);
  for (const unit of battle.units.filter((u) => u.team === 'player')) unit.hp = 0;
  battle.over = 'lose';
  battle.push({ type: 'end', text: 'You lose.' });
  return battle;
}

/** The victory screen: a won battle plus medals, relics and the tally. */
export function victoryScene() {
  const battle = new Battle(MAP_BY_ID.get('mother_brine_reef'), { seed: 5, level: 2 });
  for (const foe of battle.enemies) foe.hp = 0;
  battle.kills = 4;
  battle.bestCombo = 3;
  battle.over = 'win';
  battle.push({ type: 'end', text: 'You win.' });
  return battle;
}
