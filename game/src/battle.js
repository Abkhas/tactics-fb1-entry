// The battle engine. A battle owns the board, both sides' units, a round counter, the turn
// order, an AP/morale economy, a combo counter, the event log, and a pending-orders queue.
// Orders are what a player does on a unit's turn: move (priced by AP and by the tiles crossed),
// a skill (priced by its AP cost), or wait (refunds 1 AP). Everything is applied here and
// reported as events, so the renderer and the shot scenes both read the same truth.

import { createBoard, cellAt, unitCell, reachable, stepUnit, pushUnit, riseTide, raiseCell, lowerCell, markTile, isFree, isWalkable, moveCost, DROWN_DAMAGE, WATER, wetCount } from './board.js';
import { makePlayerUnit, makeFoeUnit, turnOrder, tickBuffs, hasBuff, addBuff, statOf, isAlive, absorbShield, resetIds } from './units.js';
import { resolveHit, describeHit, moraleFromHit } from './combat.js';
import { SKILL_BY_ID } from './data/skills.js';
import { CLASS_BY_ID } from './data/classes.js';
import { FOE_BY_ID } from './data/foes.js';
import { RELIC_BY_ID } from './data/relics.js';
import { hashSeed, createRandom } from './random.js';
import { gridDistance, neighbours, crossCells, lineCells } from './iso.js';

const PARTY = ['warden', 'tidecaller', 'harpooner', 'duelist', 'monk', 'oracle', 'geomancer'];

export class Battle {
  constructor(map, options = {}) {
    resetIds();
    this.map = map;
    this.seed = options.seed ?? 7;
    this.round = 1;
    this.events = [];
    this.log = [];
    this.combo = 0;
    this.bestCombo = 0;
    this.pushes = 0;
    this.drowns = 0;
    this.kills = 0;
    this.morale = 60;
    this.over = null;
    this.relics = (options.relics ?? []).map((id) => RELIC_BY_ID.get(id)).filter(Boolean);
    this.edicts = options.edicts ?? [];
    this.board = createBoard(map);
    this.units = [];
    this.spawnParty(map.party ?? 3, options.level ?? 1);
    this.spawnFoes(options.level ?? 1);
    this.order = turnOrder(this.units);
    this.turnIndex = 0;
    this.active = this.order[0] ?? null;
    this.push({ type: 'start', text: `${map.name}: the tide is at ${this.board.tide}.` });
  }

  spawnParty(count, level) {
    const classes = PARTY.slice(0, count);
    classes.forEach((classId, index) => {
      const unit = makePlayerUnit(classId, level);
      const start = this.map.start ?? { x: 5, y: 8 };
      const spot = this.findSpot(start.x, start.y, index);
      if (!spot) return;
      spot.unit = unit;
      this.units.push(unit);
    });
  }

  spawnFoes(level) {
    const foes = this.map.foes ?? {};
    let index = 0;
    for (const [foeId, count] of Object.entries(foes)) {
      for (let i = 0; i < count; i += 1) {
        const unit = makeFoeUnit(foeId, level);
        const spot = this.findSpot(Math.floor(this.board.w / 2), Math.min(3, 1 + index), index, 'enemy');
        index += 1;
        if (!spot) continue;
        spot.unit = unit;
        this.units.push(unit);
      }
    }
    if (this.map.boss) {
      const boss = makeFoeUnit(this.map.boss, level + 1);
      const spot = this.findSpot(Math.floor(this.board.w / 2), 2, index, 'enemy');
      if (spot) {
        spot.unit = boss;
        this.units.push(boss);
      }
    }
  }

  /** Find a free walkable cell near (x, y), spiralling outward. */
  findSpot(x, y, index = 0, team = 'player') {
    const cells = [...this.board.cells].sort((a, b) => gridDistance(a, { x, y }) - gridDistance(b, { x, y }));
    for (const cell of cells) if (isFree(cell)) return cell;
    return null;
  }

  push(event) {
    this.events.push(event);
    if (event.text) this.log.push(event.text);
    if (this.log.length > 200) this.log.shift();
  }

  get players() { return this.units.filter((u) => u.team === 'player' && isAlive(u)); }
  get enemies() { return this.units.filter((u) => u.team === 'enemy' && isAlive(u)); }
  get boss() { return this.enemies.find((u) => u.isBoss) ?? null; }

  /** Relics by hook, as a quick sum or list. */
  relic(hook) {
    return this.relics.filter((r) => r.hook === hook).reduce((sum, r) => sum + r.value, 0);
  }

  cellOf(unit) { return unitCell(this.board, unit); }

  /** Move the active unit to a reachable cell, paying AP by the tiles crossed. */
  moveTo(unit, cell) {
    if (!unit || !cell || this.over) return false;
    const from = this.cellOf(unit);
    if (!from) return false;
    const options = reachable(this.board, from, unit.move + this.relic('moveBonus') + (hasBuff(unit, 'root') ? -9 : 0), unit.team);
    if (!options.includes(cell)) return false;
    const apCost = cell.water > 0 ? 2 : 1;
    if (unit.ap < apCost) return false;
    unit.ap -= apCost;
    unit.moved = true;
    const events = [];
    stepUnit(this.board, unit, cell, events);
    events.forEach((e) => this.push(e));
    this.push({ type: 'move', unit, cell, text: `${unit.name} moves to ${cell.terrain.name}.` });
    this.tick(unit);
    return true;
  }

  /** Use a skill by id on a target cell. Handles range, AP, effects, and the combo. */
  useSkill(unit, skillId, targetCell) {
    if (!unit || !skillId || this.over) return false;
    const skill = SKILL_BY_ID.get(skillId);
    if (!skill) return false;
    const from = this.cellOf(unit);
    if (!from || !targetCell) return false;
    const dist = gridDistance(from, targetCell);
    if (dist > skill.range + (this.relic('reach') ?? 0)) return false;
    const cost = Math.max(0, skill.ap);
    if (unit.ap < cost) return false;
    unit.ap -= cost;
    unit.acted = true;
    const events = [];
    this.applySkill(unit, skill, targetCell, events);
    events.forEach((e) => this.push(e));
    this.push({ type: 'skill', unit, skill, text: `${unit.name} uses ${skill.name}.` });
    this.checkEnd();
    this.tick(unit);
    return true;
  }

  /** Apply a skill's shape and effects, in order. Shared by the player and the enemy AI. */
  applySkill(caster, skill, targetCell, events) {
    const board = this.board;
    const cells = [];
    if (skill.shape === 'single') cells.push(targetCell);
    else if (skill.shape === 'cross') cells.push(...crossCells(targetCell, board.w, board.h));
    else if (skill.shape === 'line') {
      const from = this.cellOf(caster);
      cells.push(...lineCells(from, targetCell, skill.range).map((c) => cellAt(board, c.x, c.y)).filter(Boolean));
    } else if (skill.shape === 'all') cells.push(...board.cells);
    const foes = skill.target === 'foe' || skill.target === 'tile';
    const seen = new Set();
    for (const cell of cells) {
      if (!cell) continue;
      const unit = cell.unit;
      if (!unit || seen.has(unit) || !isAlive(unit)) continue;
      seen.add(unit);
      const ally = unit.team === caster.team;
      if (skill.target === 'ally' && !ally) continue;
      if (foes && ally) continue;
      if (skill.target === 'self' && unit !== caster) continue;
      this.applyEffects(caster, unit, cell, skill, events);
    }
    // Tile-only effects (terrain, oil) still land on the target cell.
    if (!targetCell.unit) this.applyEffects(caster, null, targetCell, skill, events);
  }

  applyEffects(caster, target, cell, skill, events) {
    let counter = this.events.length * 7 + this.round;
    const seed = this.seed;
    for (const effect of skill.effects) {
      switch (effect.kind) {
        case 'damage': {
          if (!target) break;
          const b = resolveHit({
            attacker: caster, target, cellAttacker: this.cellOf(caster), cellTarget: cell,
            power: skill.power ?? 1, seed, counter, critBonus: this.relic('critBonus'), hitBonus: this.relic('hitBonus'), relicDmg: this.relic('dmgBonus'),
          });
          counter += 2;
          events.push({ type: 'hit', breakdown: b, text: describeHit(b) });
          moraleFromHit(caster, b);
          if (b.kill) this.registerKill(caster, target, cell, events);
          else if (this.relic('splashAll')) {
            for (const n of neighbours(cell, this.board.w, this.board.h)) {
              const other = cellAt(this.board, n.x, n.y);
              if (other?.unit && other.unit.team !== caster.team) {
                const s = resolveHit({ attacker: caster, target: other.unit, cellAttacker: this.cellOf(caster), cellTarget: other, power: (skill.power ?? 1) * this.relic('splashAll'), seed, counter });
                counter += 2;
                events.push({ type: 'hit', breakdown: s, text: describeHit(s) });
                if (s.kill) this.registerKill(caster, other.unit, other, events);
              }
            }
          }
          break;
        }
        case 'heal': {
          if (!target) break;
          const amount = Math.round((effect.value ?? (skill.power * statOf(caster, 'atk'))) * (1 + this.relic('healBonus')));
          target.hp = Math.min(target.maxHp, target.hp + amount);
          events.push({ type: 'heal', unit: target, amount, text: `${target.name} heals ${amount}.` });
          break;
        }
        case 'push': case 'pullAway': {
          if (!target) break;
          const source = this.cellOf(caster) ?? cell;
          pushUnit(this.board, target, effect.kind === 'pullAway' ? { x: cell.x + (cell.x - source.x), y: cell.y + (cell.y - source.y) } : source, effect.value + this.relic('pushBonus'), events);
          this.pushes += 1;
          if (!isAlive(target)) this.registerKill(caster, target, cell, events, 'push');
          break;
        }
        case 'pull': {
          if (!target) break;
          const source = this.cellOf(caster);
          pushUnit(this.board, target, { x: cell.x + (cell.x - source.x), y: cell.y + (cell.y - source.y) }, effect.value, events);
          break;
        }
        case 'pushAway': {
          for (const n of neighbours(cell, this.board.w, this.board.h)) {
            const other = cellAt(this.board, n.x, n.y);
            if (other?.unit && other.unit.team !== caster.team) pushUnit(this.board, other.unit, cell, effect.value, events);
          }
          break;
        }
        case 'mark': if (target) addBuff(target, 'mark', 1, effect.turns); break;
        case 'slow': if (target) addBuff(target, 'slow', effect.value, effect.turns); break;
        case 'haste': if (target) addBuff(target, 'haste', effect.value, effect.turns); break;
        case 'partyHaste': for (const u of this.units.filter((x) => x.team === caster.team)) addBuff(u, 'haste', effect.value, effect.turns); break;
        case 'shield': if (target) addBuff(target, 'shield', effect.value, 99); break;
        case 'guard': addBuff(caster, 'guard', effect.value, effect.turns); break;
        case 'taunt': if (target) addBuff(target, 'taunt', caster, effect.turns); break;
        case 'stun': if (target) addBuff(target, 'stun', 1, effect.turns); break;
        case 'root': if (target) addBuff(target, 'root', 1, effect.turns); break;
        case 'poison': if (target) addBuff(target, 'poison', effect.value, effect.turns); break;
        case 'burn': if (target) addBuff(target, 'burn', effect.value, effect.turns); break;
        case 'bleed': if (target) addBuff(target, 'poison', effect.value, effect.turns); break;
        case 'blind': if (target) addBuff(target, 'blind', effect.value ?? -20, effect.turns); break;
        case 'evadeUp': addBuff(caster, 'evadeUp', effect.value, effect.turns); break;
        case 'grip': addBuff(caster, 'grip', 1, effect.turns); break;
        case 'counter': addBuff(caster, 'counterRoll', effect.value, effect.turns); break;
        case 'immune': addBuff(caster, 'immune', 1, effect.turns); break;
        case 'cleanse': if (target) for (const kind of ['slow', 'mark', 'poison', 'burn', 'blind', 'stun', 'root']) delete target.buffs[kind]; break;
        case 'shieldbreak': if (target) delete target.buffs.shield; break;
        case 'lifesteal': caster.hp = Math.min(caster.maxHp, caster.hp + Math.max(1, Math.round(skill.power * statOf(caster, 'atk') / 2))); break;
        case 'execute': if (target && target.hp < target.maxHp * 0.35) { target.hp -= Math.round(statOf(caster, 'atk')); events.push({ type: 'hurt', unit: target, amount: 0, text: `${target.name} is executed.` }); if (target.hp <= 0) this.registerKill(caster, target, cell, events); } break;
        case 'terrainUp': raiseCell(this.board, cell, effect.value, events); break;
        case 'terrainDown': lowerCell(this.board, cell, effect.value, events); break;
        case 'swap': { if (!target) break; const a = this.cellOf(caster); const b = this.cellOf(target); if (a && b) { a.unit = target; b.unit = caster; } break; }
        case 'dash': { if (!target) break; const spot = neighbours(this.cellOf(target) ?? cell, this.board.w, this.board.h).map((n) => cellAt(this.board, n.x, n.y)).find((c) => isFree(c)); if (spot) { const from = this.cellOf(caster); if (from) from.unit = null; spot.unit = caster; } break; }
        case 'summon': { const hound = makeFoeUnit('barnacle_hound', 1); hound.team = caster.team; hound.name = 'Tidehound'; hound.foeId = null; const spot = neighbours(this.cellOf(caster) ?? cell, this.board.w, this.board.h).map((n) => cellAt(this.board, n.x, n.y)).find((c) => isFree(c)); if (spot) { spot.unit = hound; this.units.push(hound); } break; }
        case 'drain': if (cell) lowerCell(this.board, cell, effect.value, events); break;
        case 'morale': if (caster.team === 'player') this.morale = Math.min(100, this.morale + effect.value); break;
        case 'moraleDown': if (caster.team !== 'player') this.morale = Math.max(0, this.morale + effect.value); break;
        case 'lifeward': caster.morale = Math.min(100, caster.morale + effect.value); break;
        case 'oil': markTile(cell, effect.value, 'oil', effect.evade ?? 0); break;
        case 'splash': { for (const n of neighbours(cell, this.board.w, this.board.h)) { const other = cellAt(this.board, n.x, n.y); if (other?.unit && other.unit.team !== caster.team) { const s = resolveHit({ attacker: caster, target: other.unit, cellAttacker: this.cellOf(caster), cellTarget: other, power: effect.power, seed, counter }); counter += 2; events.push({ type: 'hit', breakdown: s, text: describeHit(s) }); if (s.kill) this.registerKill(caster, other.unit, other, events); } } break; }
        case 'chain': { const from = cell; const foes = this.units.filter((u) => u.team !== caster.team && isAlive(u)).sort((a, b) => gridDistance(this.cellOf(a), from) - gridDistance(this.cellOf(b), from)).slice(0, effect.radius); for (const foe of foes) { const s = resolveHit({ attacker: caster, target: foe, cellAttacker: this.cellOf(caster), cellTarget: this.cellOf(foe), power: (skill.power ?? 1) * 0.6, seed, counter }); counter += 2; events.push({ type: 'hit', breakdown: s, text: describeHit(s) }); if (s.kill) this.registerKill(caster, foe, this.cellOf(foe), events); } break; }
        case 'steal': if (target) { const shield = target.buffs.shield?.value ?? 0; delete target.buffs.shield; addBuff(target, 'slow', 3, 1); if (shield) addBuff(caster, 'shield', shield, 99); } break;
        default: break;
      }
    }
  }

  registerKill(caster, target, cell, events, by = 'hit') {
    this.kills += 1;
    caster.kills += 1;
    this.combo += 1;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    events.push({ type: 'kill', unit: target, by, text: `${target.name} falls. Combo ${this.combo}.` });
    if (this.relic('killHeal') && caster.team === 'player') caster.hp = Math.min(caster.maxHp, caster.hp + this.relic('killHeal'));
    if (this.relic('killMorale')) this.morale = Math.min(100, this.morale + this.relic('killMorale'));
    if (target.telegraph) target.telegraph = null;
    this.checkEnd();
  }

  /** End the active unit's turn (or auto-end when its AP is gone). */
  tick(unit) {
    if (unit.ap <= 0 || unit.acted) {
      unit.ap = 0;
      this.nextTurn();
    }
  }

  nextTurn() {
    if (this.over) return;
    const alive = turnOrder(this.units);
    this.order = alive;
    this.turnIndex = (this.turnIndex + 1) % Math.max(1, alive.length);
    if (this.turnIndex === 0) {
      this.endRound();
      if (this.over) return;
    }
    this.active = this.order[this.turnIndex] ?? null;

    if (this.active && this.active.team === 'enemy') {
      // The enemy acts on its own; the renderer plays the events back.
      this.enemyTurn(this.active);
    } else if (this.active) {
      this.active.ap = this.active.maxAp + (this.active.apBonus ?? 0);
      if (this.relic('apGainOnStart')) this.active.ap += this.relic('apGainOnStart');
      if (hasBuff(this.active, 'stun')) {
        this.push({ type: 'stun', unit: this.active, text: `${this.active.name} is stunned and loses the turn.` });
        delete this.active.buffs.stun;
        this.active.ap = 0;
        this.nextTurn();
        return;
      }
      this.push({ type: 'turn', unit: this.active, text: `Your turn: ${this.active.name}.` });
    }
  }

  endRound() {
    const events = [];
    for (const unit of this.units) if (isAlive(unit)) tickBuffs(unit, events);
    for (const event of events) this.push(event);
    for (const cell of this.board.cells) {
      if (cell.oil > 0) { cell.oil -= 1; if (cell.oil === 0) { cell.oilTurns = 0; cell.oilKind = null; cell.oilEvade = 0; } }
    }
    this.round += 1;
    this.combo = Math.max(0, this.combo - 1);
    this.morale = Math.min(100, this.morale + (this.relic('moraleTurn') ?? 0));
    riseTide(this.board, []);
    this.push({ type: 'round', text: `Round ${this.round}. Tide ${this.board.tide}.` });
    this.checkEnd();
    if (this.over) return;
    // Boss telegraph: every boss announces its next move a turn early.
    for (const boss of this.enemies.filter((u) => u.isBoss)) {
      if (boss.boss?.moves?.length) {
        const random = createRandom(hashSeed(`${this.seed}:boss:${this.round}`));
        boss.telegraph = boss.boss.moves[Math.floor(random() * boss.boss.moves.length)];
      }
    }
    for (const unit of this.units) { unit.moved = false; unit.acted = false; }
    this.order = turnOrder(this.units);
    // keep turnIndex on the fresh order: the caller reads this.order[this.turnIndex]
  }

  /** The enemy's turn: simple brains with the boss using its telegraphed move. */
  enemyTurn(unit) {
    if (!unit || !isAlive(unit) || this.over) return;
    const from = this.cellOf(unit);
    if (!from) return;
    const targets = this.units.filter((u) => u.team !== unit.team && isAlive(u));
    if (targets.length === 0) return;
    targets.sort((a, b) => gridDistance(this.cellOf(a), from) - gridDistance(this.cellOf(b), from));
    let target = targets[0];
    if (hasBuff(unit, 'taunt')) {
      const taunter = targets.find((u) => u === unit.buffs.taunt.value);
      if (taunter) target = taunter;
    }
    const targetCell = this.cellOf(target);
    const dist = gridDistance(from, targetCell);
    const attackRange = unit.boss ? unit.boss.range : unit.range;
    if (unit.isBoss && unit.telegraph) {
      const move = unit.telegraph;
      const events = [];
      this.applySkill(unit, { ...move, effects: [{ kind: 'damage' }], target: 'foe' }, targetCell, events);
      events.forEach((e) => this.push(e));
      this.push({ type: 'boss', unit, move, text: `${unit.name} uses ${move.name}: ${move.text}` });
      unit.telegraph = null;
    } else if (dist <= attackRange) {
      const b = resolveHit({ attacker: unit, target, cellAttacker: from, cellTarget: targetCell, power: 1, seed: this.seed, counter: this.round * 13 + this.events.length });
      this.push({ type: 'hit', breakdown: b, text: describeHit(b) });
      if (b.kill) this.registerKill(unit, target, targetCell, this.events);
    } else {
      // Chase: step toward the target along walkable cells, then strike if it can.
      const options = neighbours(from, this.board.w, this.board.h).map((n) => cellAt(this.board, n.x, n.y)).filter((c) => isFree(c));
      options.sort((a, b) => gridDistance(a, targetCell) - gridDistance(b, targetCell));
      const step = options[0];
      if (step) {
        const events = [];
        stepUnit(this.board, unit, step, events);
        events.forEach((e) => this.push(e));
        this.push({ type: 'move', unit, cell: step, text: `${unit.name} closes in.` });
        if (gridDistance(step, targetCell) <= attackRange) {
          const b = resolveHit({ attacker: unit, target, cellAttacker: step, cellTarget: targetCell, power: 1, seed: this.seed, counter: this.round * 17 + this.events.length });
          this.push({ type: 'hit', breakdown: b, text: describeHit(b) });
          if (b.kill) this.registerKill(unit, target, targetCell, this.events);
        }
      }
    }
    unit.ap = 0;
    this.checkEnd();
    if (!this.over) this.nextTurn();
  }

  checkEnd() {
    if (this.over) return;
    if (this.enemies.length === 0) this.over = 'win';
    else if (this.players.length === 0) this.over = 'lose';
    if (this.over) this.push({ type: 'end', text: this.over === 'win' ? 'The reef is clear.' : 'The tide takes the party.' });
  }

  /** Quick AI for a demo party member, used by the shot scenes. */
  autoPlay(unit) {
    if (!unit || unit.team !== 'player' || this.over) return;
    const from = this.cellOf(unit);
    const foes = this.enemies.sort((a, b) => gridDistance(this.cellOf(a), from) - gridDistance(this.cellOf(b), from));
    const target = foes[0];
    if (!target) return;
    const targetCell = this.cellOf(target);
    const skillId = unit.skills[0];
    if (skillId && gridDistance(from, targetCell) <= (SKILL_BY_ID.get(skillId)?.range ?? 1)) this.useSkill(unit, skillId, targetCell);
    else {
      const options = reachable(this.board, from, unit.move, unit.team).sort((a, b) => gridDistance(a, targetCell) - gridDistance(b, targetCell));
      if (options[0]) this.moveTo(unit, options[0]);
      else this.nextTurn();
    }
  }
}

export { PARTY };
