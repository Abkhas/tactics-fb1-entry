// The renderer: draws the terraced board, the water, the units, the overlays (move range,
// target range, boss telegraph) and the HUD, all on one canvas. The palette is bright: pale
// sand, mint water, coral enemies, and a warm sun.
import { VIEW, ISO, PALETTE, FONT, LAYOUT } from './config.js';
import { tileToScreen, diamond, depthOrder, gridDistance } from './iso.js';
import { heightOf, wetCount, WATER } from './board.js';
import { hasBuff, statOf } from './units.js';
import { SKILL_BY_ID, SKILLS } from './data/skills.js';
import { CLASSES } from './data/classes.js';
import { FOES, BOSSES } from './data/foes.js';
import { MAPS_BUILT } from './data/maps.js';
import { TERRAINS } from './data/terrains.js';
import { RELICS, RUNES, EDICTS } from './data/relics.js';
import { MEDALS } from './data/medals.js';

/** The content ledger, in the promised order: every number is the live data's own count. */
export function contentLedger() {
  return [
    `${CLASSES.length} classes`, `${SKILLS.length} skills`, `${RELICS.length} relics`, `${RUNES.length} runes`,
    `${FOES.length} foes`, `${BOSSES.length} bosses`, `${MAPS_BUILT.length} maps`, `${TERRAINS.length} terrains`,
    `${EDICTS.length} edicts`, `${MEDALS.length} medals`,
  ].join(' · ');
}

const TIDE_COLORS = ['#e9f6e2', '#8fd8e8', '#4fb8d8', '#2f8fc0'];

function originFor(camera) {
  return { x: camera.x, y: camera.y };
}

function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, ((n >> 16) & 255) + amount));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amount));
  const b = Math.max(0, Math.min(255, (n & 255) + amount));
  return `rgb(${r},${g},${b})`;
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.time = 0;
    this.floaters = [];
    this.camera = { x: 0, y: 0 };
    this.overlay = { move: [], target: [], hover: null, telegraph: null };
    this.resize();
  }

  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.floor(this.canvas.clientWidth || VIEW.width));
    const h = Math.max(1, Math.floor(this.canvas.clientHeight || VIEW.height));
    this.canvas.width = w * dpr;
    this.canvas.height = h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.width = w;
    this.height = h;
    this.camera.x = w / 2;
    this.camera.y = Math.max(80, h * 0.18);
  }

  addFloater(text, color = '#1b3b4a', screen) {
    this.floaters.push({ text, color, x: screen.x, y: screen.y, life: 70 });
  }

  /** Play a battle's events as floaters and screen shake cues. */
  playEvents(events) {
    for (const event of events) {
      if (event.type === 'hit' && event.breakdown) {
        const b = event.breakdown;
        const unit = this.lastBattle?.units.find((u) => u.name === b.defender);
        const cell = unit ? this.lastBattle.cellOf(unit) : null;
        if (cell) this.addFloater(b.hit ? `-${b.final}` : 'MISS', b.kill ? '#b02e4a' : b.hit ? '#1b3b4a' : '#7a8b8f', this.unitScreen(cell, unit));
      }
      if (event.type === 'kill' && event.unit) {
        const cell = this.lastBattle?.cellOf(event.unit);
        if (cell) this.addFloater('KILL', '#b02e4a', this.unitScreen(cell, event.unit));
      }
      if (event.type === 'drown' && event.unit) {
        const cell = this.lastBattle?.cellOf(event.unit);
        if (cell) this.addFloater(`drown ${event.amount}`, '#2f8fc0', this.unitScreen(cell, event.unit));
      }
      if (event.type === 'heal' && event.unit) {
        const cell = this.lastBattle?.cellOf(event.unit);
        if (cell) this.addFloater(`+${event.amount}`, '#2f8f52', this.unitScreen(cell, event.unit));
      }
    }
  }

  unitScreen(cell, unit) {
    const p = tileToScreen(cell.x, cell.y, heightOf(cell), originFor(this.camera));
    return { x: p.x, y: p.y - 30 };
  }

  update(dt) {
    this.time += dt;
    for (const f of this.floaters) { f.y -= 0.6; f.life -= 1; }
    this.floaters = this.floaters.filter((f) => f.life > 0);
  }

  /** Draw the board (or the menu backdrop), then the overlays, units, HUD. */
  draw(battle, ui = {}) {
    const ctx = this.ctx;
    this.lastBattle = battle;
    ctx.clearRect(0, 0, this.width, this.height);
    this.drawSky();
    if (!battle) return;
    this.drawBoard(battle);
    this.drawOverlays(battle, ui);
    this.drawUnits(battle, ui);
    this.drawFloaters();
    this.drawHud(battle, ui);
  }

  drawSky() {
    const ctx = this.ctx;
    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    grad.addColorStop(0, PALETTE.sky);
    grad.addColorStop(0.55, PALETTE.sky);
    grad.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);
    // The sun: a pale disc with a soft halo, low over the water.
    const sx = this.width * 0.78;
    const sy = this.height * 0.16;
    const halo = ctx.createRadialGradient(sx, sy, 4, sx, sy, 110);
    halo.addColorStop(0, 'rgba(255,246,214,0.95)');
    halo.addColorStop(1, 'rgba(255,246,214,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(sx - 110, sy - 110, 220, 220);
    ctx.fillStyle = '#fff6d6';
    ctx.beginPath();
    ctx.arc(sx, sy, 26, 0, Math.PI * 2);
    ctx.fill();
    // Distant sea: three soft bands.
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = `rgba(79,184,216,${0.10 + i * 0.05})`;
      ctx.fillRect(0, this.height * (0.52 + i * 0.055), this.width, this.height * 0.045);
    }
  }

  drawBoard(battle) {
    const board = battle.board;
    const origin = originFor(this.camera);
    const cells = depthOrder(board.cells);
    for (const cell of cells) {
      this.drawTile(cell, origin, battle);
    }
    // The tide line: a bright rim on every wet cell's edge.
    for (const cell of board.cells) {
      if (cell.water === 0) continue;
      const pts = diamond(cell.x, cell.y, heightOf(cell), origin);
      this.ctx.strokeStyle = `rgba(255,255,255,${0.5 + 0.1 * Math.sin(this.time / 20 + cell.x + cell.y)})`;
      this.ctx.lineWidth = 1.5;
      this.ctx.beginPath();
      this.ctx.moveTo(pts[0].x, pts[0].y);
      for (const p of pts.slice(1)) this.ctx.lineTo(p.x, p.y);
      this.ctx.closePath();
      this.ctx.stroke();
    }
  }

  drawTile(cell, origin, battle) {
    const ctx = this.ctx;
    const level = heightOf(cell);
    const pts = diamond(cell.x, cell.y, level, origin);
    const base = cell.terrain.top;
    // Side faces: left and right, down to the ground plane.
    const drop = 8 + level * ISO.levelH + ISO.levelH;
    const left = [pts[3], pts[2], { x: pts[2].x, y: pts[2].y + drop }, { x: pts[3].x, y: pts[3].y + drop }];
    const right = [pts[2], pts[1], { x: pts[1].x, y: pts[1].y + drop }, { x: pts[2].x, y: pts[2].y + drop }];
    this.poly(left, cell.terrain.left);
    this.poly(right, cell.terrain.right);
    // The top face: terrain colour, tinted blue with water depth.
    let top = base;
    if (cell.water > 0) {
      top = this.mix(base, TIDE_COLORS[Math.min(3, cell.water)], 0.55 + cell.water * 0.1);
    }
    this.poly(pts, top);
    // Terrain texture: a few short strokes or dots, deterministic per cell.
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.strokeStyle = cell.terrain.edge;
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i += 1) {
      const n = ((cell.x * 7 + cell.y * 13 + i * 5) % 9) - 4;
      const px = (pts[0].x + pts[2].x) / 2 + n * 4;
      const py = (pts[0].y + pts[2].y) / 2 + ((i * 7 + cell.x) % 5) - 2;
      ctx.beginPath();
      if (cell.terrain.id === 'kelpbed' || cell.terrain.id === 'mudflat') { ctx.moveTo(px, py); ctx.quadraticCurveTo(px + 2, py - 5, px + n, py - 9); }
      else { ctx.moveTo(px - 4, py); ctx.lineTo(px + 4, py); }
      ctx.stroke();
    }
    ctx.restore();
    // Water shimmer on wet tiles.
    if (cell.water > 0) {
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = '#ffffff';
      const wob = Math.sin(this.time / 18 + cell.x * 2 + cell.y) * 3;
      ctx.beginPath();
      ctx.moveTo(pts[3].x + 8, pts[3].y + wob);
      ctx.quadraticCurveTo((pts[3].x + pts[2].x) / 2, pts[3].y + 4 + wob, pts[2].x - 8, pts[2].y + wob);
      ctx.stroke();
      ctx.restore();
    }
    // The shrine: a small bright pillar on its tile.
    if (board_shrine(battle, cell)) {
      const top = { x: (pts[0].x + pts[2].x) / 2, y: (pts[0].y + pts[2].y) / 2 };
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.moveTo(top.x, top.y - 26);
      ctx.lineTo(top.x + 7, top.y - 12);
      ctx.lineTo(top.x, top.y + 2);
      ctx.lineTo(top.x - 7, top.y - 12);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#c9a23c';
      ctx.stroke();
    }
    // Oil / smoke marker.
    if (cell.oil > 0) {
      ctx.fillStyle = cell.oilKind === 'oil' ? 'rgba(60,50,20,0.35)' : 'rgba(200,200,210,0.45)';
      this.poly(pts, cell.oilKind === 'oil' ? 'rgba(60,50,20,0.35)' : 'rgba(220,220,230,0.45)');
    }
  }

  drawOverlays(battle, ui) {
    const ctx = this.ctx;
    const origin = originFor(this.camera);
    const paint = (cells, color) => {
      for (const cell of cells) {
        if (!cell) continue;
        const pts = diamond(cell.x, cell.y, heightOf(cell), origin);
        this.poly(pts, color);
      }
    };
    if (this.overlay.move?.length) paint(this.overlay.move, 'rgba(120,220,180,0.38)');
    if (this.overlay.target?.length) paint(this.overlay.target, 'rgba(240,120,140,0.40)');
    if (this.overlay.hover) paint([this.overlay.hover], 'rgba(255,255,255,0.35)');
    if (this.overlay.telegraph) {
      const pts = diamond(this.overlay.telegraph.x, this.overlay.telegraph.y, heightOf(this.overlay.telegraph), origin);
      this.ctx.strokeStyle = '#b02e4a';
      this.ctx.lineWidth = 2;
      this.ctx.setLineDash([5, 4]);
      this.ctx.beginPath();
      this.ctx.moveTo(pts[0].x, pts[0].y);
      for (const p of pts.slice(1)) this.ctx.lineTo(p.x, p.y);
      this.ctx.closePath();
      this.ctx.stroke();
      this.ctx.setLineDash([]);
    }
  }

  drawUnits(battle, ui) {
    const origin = originFor(this.camera);
    const units = battle.units.filter((u) => u.hp > 0);
    units.sort((a, b) => {
      const ca = battle.cellOf(a); const cb = battle.cellOf(b);
      return (ca.x + ca.y) - (cb.x + cb.y);
    });
    for (const unit of units) {
      const cell = battle.cellOf(unit);
      if (!cell) continue;
      const p = tileToScreen(cell.x, cell.y, heightOf(cell), origin);
      const bob = Math.sin(this.time / 25 + cell.x * 2) * 1.5;
      const isActive = battle.active === unit;
      // Shadow.
      this.ctx.fillStyle = 'rgba(20,40,50,0.22)';
      this.ctx.beginPath();
      this.ctx.ellipse(p.x, p.y + 2, 14, 6, 0, 0, Math.PI * 2);
      this.ctx.fill();
      // The body: a bright rounded shape with the class colour; the team's rim.
      const rim = unit.team === 'player' ? PALETTE.playerInk : PALETTE.foeInk;
      const body = unit.color;
      this.ctx.fillStyle = body;
      this.ctx.strokeStyle = rim;
      this.ctx.lineWidth = isActive ? 2.5 : 1.5;
      drawShape(this.ctx, unit.shape, p.x, p.y - 16 + bob, 11);
      this.ctx.fill();
      this.ctx.stroke();
      // Eyes: two dots, so it reads as a creature.
      this.ctx.fillStyle = '#17252b';
      this.ctx.beginPath();
      this.ctx.arc(p.x - 3, p.y - 19 + bob, 1.6, 0, Math.PI * 2);
      this.ctx.arc(p.x + 3, p.y - 19 + bob, 1.6, 0, Math.PI * 2);
      this.ctx.fill();
      // Active ring.
      if (isActive) {
        this.ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.ellipse(p.x, p.y + 2, 18, 8, 0, 0, Math.PI * 2);
        this.ctx.stroke();
      }
      // hp bar.
      const w = 26;
      const ratio = Math.max(0, unit.hp / unit.maxHp);
      this.ctx.fillStyle = 'rgba(20,40,50,0.35)';
      this.ctx.fillRect(p.x - w / 2, p.y - 40 + bob, w, 4);
      this.ctx.fillStyle = unit.team === 'player' ? '#3fbf7f' : '#e0607a';
      this.ctx.fillRect(p.x - w / 2, p.y - 40 + bob, w * ratio, 4);
      // status pips.
      let pip = 0;
      for (const kind of ['mark', 'slow', 'stun', 'root', 'shield', 'guard', 'poison', 'burn']) {
        if (!hasBuff(unit, kind)) continue;
        this.ctx.fillStyle = { mark: '#f0a030', slow: '#4fa8d8', stun: '#e0d040', root: '#3f8f4f', shield: '#8fd0f0', guard: '#a080d0', poison: '#7fbf3f', burn: '#e06030' }[kind];
        this.ctx.fillRect(p.x - 12 + pip * 5, p.y - 45 + bob, 3, 3);
        pip += 1;
      }
      if (unit.isBoss) {
        this.ctx.fillStyle = '#fff';
        this.ctx.font = `bold 9px ${FONT}`;
        this.ctx.textAlign = 'center';
        this.ctx.fillText('BOSS', p.x, p.y - 50 + bob);
      }
    }
  }

  drawFloaters() {
    for (const f of this.floaters) {
      this.ctx.save();
      this.ctx.globalAlpha = Math.min(1, f.life / 30);
      this.ctx.font = `bold 13px ${FONT}`;
      this.ctx.textAlign = 'center';
      this.ctx.fillStyle = f.color;
      this.ctx.fillText(f.text, f.x, f.y);
      this.ctx.restore();
    }
  }

  drawHud(battle, ui) {
    const ctx = this.ctx;
    const pad = 10;
    // Top bar: round, tide, morale, combo.
    this.panel(pad, pad, this.width - pad * 2, 40);
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 14px ${FONT}`;
    ctx.fillText(`${battle.map.name}`, pad + 14, pad + 17);
    ctx.font = `11px ${FONT}`;
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.fillText(`Round ${battle.round}   Tide ${battle.board.tide}   Wet ${wetCount(battle.board)}/${battle.board.cells.length}`, pad + 14, pad + 33);
    // Morale meter.
    const mx = this.width * 0.52;
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.fillText('Morale', mx, pad + 14);
    ctx.fillStyle = 'rgba(20,40,50,0.15)';
    ctx.fillRect(mx, pad + 20, 130, 8);
    ctx.fillStyle = '#f0b040';
    ctx.fillRect(mx, pad + 20, 130 * (battle.morale / 100), 8);
    // Combo.
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 18px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(`x${Math.max(1, battle.combo)}`, this.width - pad - 16, pad + 27);
    ctx.font = `10px ${FONT}`;
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.fillText('combo', this.width - pad - 16, pad + 38);

    // Turn order strip: the next few turns, right side under the bar.
    if (battle.order?.length) {
      const y = pad + 52;
      this.panel(this.width - 190, y, 180, 30);
      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.font = `10px ${FONT}`;
      ctx.fillText('Turn order', this.width - 180, y + 12);
      const start = Math.max(0, battle.turnIndex);
      battle.order.slice(start, start + 8).forEach((unit, i) => {
        ctx.fillStyle = unit.team === 'player' ? '#3fbf7f' : '#e0607a';
        ctx.beginPath();
        ctx.arc(this.width - 178 + i * 16, y + 22, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = `bold 7px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText(unit.name.slice(0, 1), this.width - 178 + i * 16, y + 24);
      });
    }

    // Boss telegraph.
    const boss = battle.boss;
    if (boss?.telegraph) {
      const y = this.height - 118;
      this.panel(pad, y, 320, 38);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#b02e4a';
      ctx.font = `bold 12px ${FONT}`;
      ctx.fillText(`! ${boss.name}: ${boss.telegraph.name}`, pad + 12, y + 16);
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.font = `10px ${FONT}`;
      ctx.fillText(boss.telegraph.text, pad + 12, y + 30);
    }

    // Active unit card + AP pips.
    const active = battle.active;
    if (active) {
      const y = this.height - 70;
      this.panel(pad, y, 320, 60);
      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.ink;
      ctx.font = `bold 13px ${FONT}`;
      ctx.fillText(active.name, pad + 12, y + 18);
      ctx.font = `11px ${FONT}`;
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.fillText(`HP ${Math.max(0, active.hp)}/${active.maxHp}  ATK ${statOf(active, 'atk')}  DEF ${active.def}  SPD ${statOf(active, 'spd')}`, pad + 12, y + 33);
      for (let i = 0; i < active.maxAp; i += 1) {
        ctx.fillStyle = i < active.ap ? '#f0b040' : 'rgba(20,40,50,0.15)';
        ctx.beginPath();
        ctx.arc(pad + 16 + i * 16, y + 48, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.fillText('AP', pad + 16 + active.maxAp * 16 + 2, y + 52);
    }

    // Orders footer: the active unit's skills as priced buttons.
    const skills = (active?.skills ?? []).map((id) => SKILL_BY_ID.get(id)).filter(Boolean);
    const y = this.height - 70;
    const x0 = 340;
    const bw = Math.min(150, (this.width - x0 - pad - 90) / Math.max(1, skills.length));
    skills.forEach((skill, i) => {
      const x = x0 + i * (bw + 6);
      if (x + bw > this.width - pad) return;
      const selected = ui.selectedSkill === skill.id;
      this.panel(x, y, bw, 60, selected ? 'rgba(240,176,64,0.35)' : PALETTE.panel);
      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.ink;
      ctx.font = `bold 11px ${FONT}`;
      ctx.fillText(skill.name, x + 8, y + 16);
      ctx.font = `9px ${FONT}`;
      ctx.fillStyle = PALETTE.inkSoft;
      wrapText(ctx, skill.text, x + 8, y + 30, bw - 14, 10, 2);
      ctx.fillStyle = '#f0b040';
      ctx.font = `bold 10px ${FONT}`;
      ctx.fillText(`${skill.ap} AP`, x + 8, y + 54);
    });
    // Wait button.
    const wx = Math.min(this.width - pad - 74, x0 + skills.length * (bw + 6) + 6);
    if (wx + 74 <= this.width - pad) {
      this.panel(wx, y, 74, 60);
      ctx.fillStyle = PALETTE.ink;
      ctx.font = `bold 11px ${FONT}`;
      ctx.fillText('Wait', wx + 10, y + 16);
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.font = `9px ${FONT}`;
      wrapText(ctx, 'End the turn and gain 1 AP back.', wx + 10, y + 30, 58, 10, 2);
    }

    // The content ledger, right-aligned in the footer band above the order cards.
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(27,59,74,0.55)';
    ctx.font = `9px ${FONT}`;
    ctx.fillText(contentLedger(), this.width - pad - 4, this.height - 96);

    // Log lines: the last six, on a soft panel above the footer on the left.
    const logLines = battle.log.slice(-6);
    this.panel(pad, this.height - 208, 470, 84);
    logLines.forEach((line, i) => {
      ctx.fillStyle = 'rgba(27,59,74,0.82)';
      ctx.font = `10px ${FONT}`;
      ctx.textAlign = 'left';
      ctx.fillText(line, pad + 10, this.height - 192 + i * 12);
    });

    // Banner for the end of a battle.
    if (battle.over) {
      this.panel(this.width / 2 - 170, this.height / 2 - 44, 340, 88);
      ctx.textAlign = 'center';
      ctx.fillStyle = battle.over === 'win' ? '#2f8f52' : '#b02e4a';
      ctx.font = `bold 24px ${FONT}`;
      ctx.fillText(battle.over === 'win' ? 'Reef Clear' : 'The Tide Wins', this.width / 2, this.height / 2 - 8);
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.font = `12px ${FONT}`;
      ctx.fillText(battle.over === 'win' ? `Combo best ${battle.bestCombo} · Kills ${battle.kills} · Press R for the next map` : 'Press R to try this map again', this.width / 2, this.height / 2 + 16);
    }
  }

  panel(x, y, w, h, fill = PALETTE.panel) {
    const ctx = this.ctx;
    ctx.fillStyle = fill;
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1;
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();
  }

  poly(points, fill) {
    const ctx = this.ctx;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (const p of points.slice(1)) ctx.lineTo(p.x, p.y);
    ctx.closePath();
    ctx.fill();
  }

  mix(a, b, t) {
    const pa = parseInt(a.slice(1), 16);
    const pb = parseInt(b.slice(1), 16);
    const mixc = (x, y) => Math.round(x + (y - x) * Math.min(1, t));
    return `rgb(${mixc((pa >> 16) & 255, (pb >> 16) & 255)},${mixc((pa >> 8) & 255, (pb >> 8) & 255)},${mixc(pa & 255, pb & 255)})`;
  }
}

function board_shrine(battle, cell) {
  return battle.board.shrine >= 0 && battle.board.cells[battle.board.shrine] === cell;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
  const words = String(text).split(' ');
  let line = '';
  let lines = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      line = word;
      lines += 1;
      if (lines >= maxLines) return;
    } else line = test;
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineHeight);
}

/** The unit silhouettes: one small vector shape per class archetype. */
function drawShape(ctx, shape, x, y, r) {
  ctx.beginPath();
  switch (shape) {
    case 'shield': case 'wall': ctx.moveTo(x, y - r); ctx.lineTo(x + r, y - r / 2); ctx.lineTo(x + r, y + r / 3); ctx.quadraticCurveTo(x, y + r * 1.2, x, y + r * 1.2); ctx.quadraticCurveTo(x, y + r * 1.2, x - r, y + r / 3); ctx.lineTo(x - r, y - r / 2); ctx.closePath(); break;
    case 'orb': case 'bell': ctx.arc(x, y, r * 0.9, 0, Math.PI * 2); break;
    case 'spear': case 'lance': ctx.moveTo(x, y - r * 1.2); ctx.lineTo(x + r * 0.45, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.45, y); ctx.closePath(); break;
    case 'blade': case 'knife': ctx.moveTo(x - r * 0.5, y + r); ctx.lineTo(x + r * 0.2, y - r); ctx.lineTo(x + r * 0.7, y - r * 0.6); ctx.lineTo(x, y + r); ctx.closePath(); break;
    case 'fist': ctx.arc(x, y, r * 0.85, 0, Math.PI * 2); break;
    case 'tome': ctx.rect(x - r * 0.8, y - r * 0.7, r * 1.6, r * 1.4); break;
    case 'wand': ctx.moveTo(x - r * 0.4, y + r); ctx.lineTo(x + r * 0.3, y - r * 0.6); ctx.lineTo(x + r * 0.8, y - r); ctx.lineTo(x + r, y - r * 0.4); ctx.lineTo(x + r * 0.1, y + r); ctx.closePath(); break;
    case 'claw': ctx.moveTo(x - r, y + r * 0.4); ctx.quadraticCurveTo(x, y - r * 1.2, x + r, y + r * 0.4); ctx.quadraticCurveTo(x, y - r * 0.2, x - r, y + r * 0.4); break;
    case 'flask': ctx.moveTo(x - r * 0.3, y - r); ctx.lineTo(x + r * 0.3, y - r); ctx.lineTo(x + r * 0.3, y - r * 0.2); ctx.quadraticCurveTo(x + r, y + r * 0.5, x, y + r); ctx.quadraticCurveTo(x - r, y + r * 0.5, x - r * 0.3, y - r * 0.2); ctx.closePath(); break;
    case 'scythe': ctx.arc(x + r * 0.3, y + r * 0.2, r, Math.PI * 0.9, Math.PI * 1.9); ctx.lineTo(x - r * 0.6, y + r); break;
    case 'crab': ctx.ellipse(x, y, r, r * 0.7, 0, 0, Math.PI * 2); break;
    case 'hound': case 'otter': ctx.ellipse(x, y + r * 0.2, r * 1.1, r * 0.6, 0, 0, Math.PI * 2); break;
    case 'gull': ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x, y - r, x + r, y); ctx.quadraticCurveTo(x, y - r * 0.2, x - r, y); break;
    case 'serpent': case 'eel': ctx.moveTo(x - r, y + r * 0.4); ctx.quadraticCurveTo(x - r * 0.4, y - r, x + r * 0.2, y); ctx.quadraticCurveTo(x + r * 0.7, y - r * 0.4, x + r, y + r * 0.3); break;
    case 'shark': ctx.moveTo(x - r, y + r * 0.4); ctx.lineTo(x + r, y); ctx.lineTo(x - r, y - r * 0.5); ctx.closePath(); break;
    case 'jelly': ctx.arc(x, y - r * 0.2, r * 0.7, Math.PI, 0); for (let i = 0; i < 3; i += 1) { ctx.moveTo(x - r * 0.5 + i * r * 0.5, y); ctx.lineTo(x - r * 0.6 + i * r * 0.5, y + r * 0.8); } break;
    default: ctx.arc(x, y, r * 0.85, 0, Math.PI * 2);
  }
}
