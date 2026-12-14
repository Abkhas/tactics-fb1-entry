// The board and its tide. A board is a grid of cells: each has a terrain, a terrace `level`
// (0 is the lowest), a unit, and a water depth of 0 (dry), 1 (shallow), 2 (deep) or 3 (drowning).
// The tide rises on a fixed cadence: every `riseEvery` rounds, every low-lying cell fills one
// more step of water, and water spills from a full cell into its lower neighbours: the chain.
// Pushes move units: a unit pushed into water takes drowning damage, a unit pushed into a unit
// pushes that one in turn (the chain push), and a unit pushed into a wall stops.

import { TERRAIN_BY_ID } from './data/terrains.js';
import { gridDistance, neighbours } from './iso.js';

export const WATER = ['dry', 'shallow', 'deep', 'drowning'];
export const DROWN_DAMAGE = [0, 3, 7, 12];

export function createBoard(map) {
  const w = 11;
  const h = 9;
  const cells = map.board.terrain.map((terrainId, index) => ({
    x: index % w,
    y: Math.floor(index / w),
    terrain: TERRAIN_BY_ID.get(terrainId),
    level: map.board.lift[index] ?? 0,
    water: 0,
    unit: null,
    oil: 0,
    oilTurns: 0,
  }));
  // Lift terraces where neighbours differ, so the board reads as steps rather than one flat
  // plane with a few odd tiles: each cell sits on its own map lift, clamped to its terrain.
  for (const cell of cells) {
    cell.level = Math.max(cell.level, 0);
    cell.water = 0;
  }
  return {
    w, h, cells,
    tide: Math.min(map.tide, 3),
    rise: 0,
    riseEvery: 3,
    tideHold: 0,
    shrine: map.board.shrineTile >= 0 ? map.board.shrineTile : -1,
    shrineText: map.shrine,
    shrineUsed: false,
    tideTurn: false,
    log: [],
  };
}

export function cellAt(board, x, y) {
  if (x < 0 || y < 0 || x >= board.w || y >= board.h) return null;
  return board.cells[y * board.w + x];
}

export function unitCell(board, unit) {
  return board.cells.find((cell) => cell.unit === unit) ?? null;
}

export function heightOf(cell) {
  return cell.level + cell.water;
}

export function isWet(cell) {
  return cell !== null && cell.water > 0;
}

export function isWalkable(cell) {
  return cell !== null && cell.water < 3 && cell.terrain.passable !== false;
}

export function isFree(cell) {
  return cell !== null && cell.unit === null && isWalkable(cell);
}

export function moveCost(cell) {
  const base = cell.terrain.cost;
  if (cell.water > 0) return base + cell.water;
  return base;
}

/** Tiles a unit with `move` points can reach: a cheap flood fill over walkable, free cells. */
export function reachable(board, from, move, team) {
  const seen = new Map();
  const dist = new Map();
  const start = cellAt(board, from.x, from.y);
  if (!start) return [];
  seen.set(start, null);
  dist.set(start, 0);
  const queue = [start];
  const out = [];
  while (queue.length > 0) {
    const cell = queue.shift();
    const cost = dist.get(cell);
    for (const n of neighbours(cell, board.w, board.h)) {
      const next = cellAt(board, n.x, n.y);
      if (!next || seen.has(next) || !isWalkable(next)) continue;
      if (next.unit && next.unit.team !== team) continue;
      const nextCost = cost + moveCost(next);
      if (nextCost > move) continue;
      seen.set(next, cell);
      dist.set(next, nextCost);
      if (!next.unit) out.push(next);
      queue.push(next);
    }
  }
  return out;
}

/** Walk a unit one tile: oil slows it, thorny terrain hurts it, water soaks it. */
export function stepUnit(board, unit, cell, events) {
  const origin = unitCell(board, unit);
  if (origin) origin.unit = null;
  cell.unit = unit;
  if (cell.oil > 0) events.push({ type: 'slow', unit, turns: cell.oilTurns, text: `${unit.name} wades through oil.` });
  if (cell.terrain.id === 'thornreef') {
    unit.hp -= 3;
    events.push({ type: 'hurt', unit, amount: 3, text: `${unit.name} is cut by the thorn reef.` });
  }
  if (cell.terrain.id === 'sacredpool' && unit.team === 'player') {
    unit.morale = Math.min(100, unit.morale + 4);
  }
  if (cell.water > 0) {
    unit.hp -= cell.water * 2;
    events.push({ type: 'hurt', unit, amount: cell.water * 2, text: `${unit.name} wades into ${WATER[cell.water]} water.` });
  }
}

/**
 * Push a unit n tiles away from `source`. Returns the events of the push: each tile it moves
 * through, and what happened there: blocked by a wall, shoved into another unit (which then
 * gets pushed itself: the chain), or drowned in water.
 */
export function pushUnit(board, target, source, tiles, events, depth = 0) {
  const cell = unitCell(board, target);
  if (!cell || depth > 6) return;
  const dx = Math.sign(cell.x - source.x);
  const dy = Math.sign(cell.y - source.y);
  const stepX = dx !== 0 ? dx : 0;
  const stepY = stepX !== 0 ? 0 : dy;
  let moved = 0;
  for (let i = 0; i < tiles; i += 1) {
    const next = cellAt(board, cell.x + stepX, cell.y + stepY);
    if (!next || next.terrain.id === 'deeptrench') break;
    if (next.unit) {
      // Chain: the unit behind is pushed one tile in the same direction, then this one moves in.
      pushUnit(board, next.unit, cell, 1, events, depth + 1);
      const after = cellAt(board, cell.x + stepX, cell.y + stepY);
      if (after && after.unit) break;
    }
    const from = cell;
    stepUnit(board, target, next, events);
    moved += 1;
    if (next.water >= 2) {
      const dmg = DROWN_DAMAGE[Math.min(3, next.water)] + (target.team === 'player' ? 0 : 1);
      target.hp -= dmg;
      events.push({ type: 'drown', unit: target, amount: dmg, text: `${target.name} is pushed into the ${WATER[next.water]} water for ${dmg}.` });
      if (target.hp <= 0) {
        events.push({ type: 'kill', unit: target, by: 'drown', text: `${target.name} is swept under.` });
        return;
      }
    }
    // Higher terrace: the push stops at the step.
    if (next.level > from.level + 1) break;
  }
  if (moved > 0) events.push({ type: 'push', unit: target, tiles: moved, text: `${target.name} is pushed ${moved} tile${moved > 1 ? 's' : ''}.` });
}

/** Rise the tide one step: every dry low cell floods, then water spills downhill. */
export function riseTide(board, events) {
  board.rise += 1;
  board.tideTurn = true;
  if (board.tideHold > 0) {
    board.tideHold -= 1;
    events.push({ type: 'tide', text: 'The tide is held.' });
    return;
  }
  if (board.rise % board.riseEvery !== 0) {
    board.tideTurn = false;
    return;
  }
  board.tide = Math.min(3, board.tide + 1);
  const flooded = [];
  for (const cell of board.cells) {
    const floor = cell.level;
    const depth = board.tide - (cell.terrain.keywords.includes('high') ? 1 : 0) - floor;
    if (depth > cell.water && cell.water < 3) {
      cell.water = Math.min(3, depth);
      flooded.push(cell);
    }
  }
  // Spill: water from a deep cell flows into any lower neighbour that is drier.
  for (const cell of flooded) {
    for (const n of neighbours(cell, board.w, board.h)) {
      const next = cellAt(board, n.x, n.y);
      if (next && next.water < cell.water - 1) {
        next.water = Math.min(3, cell.water - 1);
        events.push({ type: 'flood', cell: next, text: `Water spills into ${next.terrain.name}.` });
      }
    }
  }
  for (const cell of board.cells) {
    if (cell.unit) {
      const dmg = cell.terrain.keywords.includes('shelter') ? 0 : DROWN_DAMAGE[cell.water];
      if (dmg > 0 && !(cell.unit.buffs?.immune)) {
        cell.unit.hp -= dmg;
        events.push({ type: 'drown', unit: cell.unit, amount: dmg, text: `${cell.unit.name} is caught by the rising tide for ${dmg}.` });
        if (cell.unit.hp <= 0) events.push({ kind: 'kill', type: 'kill', unit: cell.unit, by: 'tide', text: `${cell.unit.name} drowns in the tide.` });
      }
    }
  }
  events.push({ type: 'tide', text: `The tide rises to ${board.tide}.` });
}

/** Lower every terrace by a flooding count (used by the Geomancer's Sink and fragile maps). */
export function lowerCell(board, cell, by, events) {
  cell.level = Math.max(0, cell.level - by);
  events.push({ type: 'terrain', cell, text: `${cell.terrain.name} drops a terrace.` });
}

export function raiseCell(board, cell, by, events) {
  cell.level += by;
  events.push({ type: 'terrain', cell, text: `${cell.terrain.name} rises a terrace.` });
}

/** Mark a tile with oil or smoke for a number of turns. */
export function markTile(cell, turns, kind, evade) {
  cell.oil = turns;
  cell.oilTurns = turns;
  cell.oilKind = kind;
  cell.oilEvade = evade ?? 0;
}

/** Count how many cells are wet, for the HUD's tide meter. */
export function wetCount(board) {
  return board.cells.filter((cell) => cell.water > 0).length;
}

/** Distance from a unit to the nearest water, used by the Tide rune. */
export function nearestWater(board, cell) {
  let best = null;
  let bestD = 99;
  for (const other of board.cells) {
    if (other.water === 0) continue;
    const d = gridDistance(cell, other);
    if (d < bestD) { bestD = d; best = other; }
  }
  return best;
}
