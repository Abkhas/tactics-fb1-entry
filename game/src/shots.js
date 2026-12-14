// The shot scenes, used by the competition's screenshot harness and by ?shot= URLs:
//   combo     a mid-battle board with a chain push mid-combo and the HIT/DMG/KILL log
//   campaign  the campaign map screen with the 8 chapters and their medals
//   victory   the victory screen with medals, relics and the run's tally
//   defeat    the defeat screen after a lost battle
// Each scene builds a battle, plays a fixed script of orders, and hands it to the renderer.

import { Battle } from './battle.js';
import { isWalkable } from './board.js';
import { MAP_BY_ID, CAMPAIGN } from './data/maps.js';
import { MEDALS } from './data/medals.js';
import { RELICS } from './data/relics.js';
import { createRandom, hashSeed } from './random.js';

export const SHOTS = ['combo', 'campaign', 'victory', 'defeat'];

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
  if (warden && foe) {
    const cell = battle.cellOf(foe);
    if (cell) battle.useSkill(warden, 'warden_shove', cell);
  }
  if (caller && second) {
    const cell = battle.cellOf(second);
    if (cell) battle.useSkill(caller, 'tidecaller_surge', cell);
  }
  // Water is up a step, so the scene shows the tide mid-rise.
  battle.board.tide = 2;
  for (const c of battle.board.cells) if (c.level === 0 && c.y >= 5) c.water = 1;
  battle.combo = 3;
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

/** The defeat screen: a lost battle on the shoals. */
export function defeatScene() {
  const battle = new Battle(MAP_BY_ID.get('tidebreak_shoals'), { seed: 9, level: 1 });
  for (const unit of battle.players) unit.hp = 0;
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
