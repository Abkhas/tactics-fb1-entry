// The game controller: the screen state machine (title, menu, campaign, battle, victory,
// defeat), the click/keyboard handlers the input module calls, and the run's persistent state
// (gold, medals, relics, the map you are on). Everything is drawn by render.js, and the shot
// scenes from shots.js can be forced with ?shot=cover|combo|campaign|victory|defeat.

import { Renderer, contentLedger } from './render.js';
import { attachInput } from './input.js';
import { Battle } from './battle.js';
import { CAMPAIGN, MAP_BY_ID } from './data/maps.js';
import { MEDALS } from './data/medals.js';
import { RELICS } from './data/relics.js';
import { CLASSES } from './data/classes.js';
import { SKILL_BY_ID } from './data/skills.js';
import { reachable } from './board.js';
import { isAlive as alive } from './units.js';
import { gridDistance } from './iso.js';
import { coverScene, comboScene, campaignScene, victoryScene, defeatScene } from './shots.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new Renderer(canvas);
    this.screen = 'title';
    this.battle = null;
    this.selectedSkill = null;
    this.menuOpen = false;
    this.campaign = campaignScene();
    this.run = {
      mapIndex: 0,
      gold: 60,
      medals: new Set(),
      relics: ['drowned_lantern', 'barnacle_gauntlet'],
      wins: 0,
      chapter: 1,
      drowned: 0,
      pushes: 0,
      bestCombo: 0,
      party: ['warden', 'tidecaller', 'harpooner'],
    };
    this.time = 0;
    this.lastTime = 0;
    this.intro = 0;
    this.shot = new URLSearchParams(window.location.search).get('shot');
    attachInput(canvas, this);
    window.addEventListener('resize', () => this.renderer.resize());
    if (this.shot) this.startShot(this.shot);
    else this.screen = 'title';
    this.frame = this.frame.bind(this);
    requestAnimationFrame(this.frame);
  }

  startShot(name) {
    if (name === 'cover') {
      this.battle = coverScene();
      this.screen = 'battle';
      this.selectedSkill = this.battle.active?.skills?.[0] ?? null;
      this.shotMode = true;
    } else if (name === 'combo') {
      this.battle = comboScene();
      this.screen = 'battle';
      this.selectedSkill = this.battle.active?.skills?.[0] ?? null;
      this.shotMode = true;
    } else if (name === 'campaign') {
      this.screen = 'campaign';
      this.shotMode = true;
    } else if (name === 'victory') {
      this.battle = victoryScene();
      this.run.medals = new Set(MEDALS.slice(0, 3).map((m) => m.id));
      this.screen = 'victory';
      this.shotMode = true;
    } else if (name === 'defeat') {
      this.battle = defeatScene();
      this.screen = 'defeat';
      this.shotMode = true;
    }
  }

  frame(now) {
    const dt = Math.min(3, (now - this.lastTime) / 16.67 || 0);
    this.lastTime = now;
    this.time += dt;
    this.renderer.update(dt);
    this.draw();
    requestAnimationFrame(this.frame);
  }

  draw() {
    if (this.screen === 'battle') {
      this.renderer.draw(this.battle, { selectedSkill: this.selectedSkill });
      if (this.menuOpen) this.drawMenuOverlay();
      return;
    }
    if (this.screen === 'campaign') {
      this.renderer.draw(null);
      drawCampaign(this.renderer, this.campaign);
      return;
    }
    if (this.screen === 'victory') {
      this.renderer.draw(this.battle, {});
      drawVictory(this.renderer, this.battle, this.run);
      return;
    }
    if (this.screen === 'defeat') {
      this.renderer.draw(this.battle, {});
      drawDefeat(this.renderer, this.battle);
      return;
    }
    this.renderer.draw(null);
    drawTitle(this.renderer, this.time, this.intro);
  }

  drawMenuOverlay() {
    const r = this.renderer;
    r.panel(r.width / 2 - 160, r.height / 2 - 110, 320, 220);
    r.ctx.textAlign = 'center';
    r.ctx.fillStyle = '#1b3b4a';
    r.ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
    r.ctx.fillText('Paused', r.width / 2, r.height / 2 - 76);
    r.ctx.font = '12px "Trebuchet MS", sans-serif';
    r.ctx.fillStyle = '#4a6b78';
    const lines = ['M: resume', 'R: restart this map', 'Esc: back to the campaign map', `Gold ${this.run.gold} · Relics ${this.run.relics.length} · Medals ${this.run.medals.size}`];
    lines.forEach((line, i) => r.ctx.fillText(line, r.width / 2, r.height / 2 - 40 + i * 24));
  }

  // ---- clicks and keys -------------------------------------------------------------

  onHover(cell) {
    if (!this.battle || this.screen !== 'battle') return;
    this.hoverCell = cell;
    this.updateOverlay();
  }

  onClick(cell) {
    if (this.screen === 'title') { this.screen = 'campaign'; return; }
    if (this.screen === 'campaign') { this.onCampaignClick(cell); return; }
    if (this.screen === 'victory' || this.screen === 'defeat') { this.onRestart(); return; }
    if (!this.battle || this.battle.over) return;
    const unit = this.battle.active;
    if (!unit || unit.team !== 'player') return;
    const from = this.battle.cellOf(unit);
    if (!from) return;
    if (this.selectedSkill) {
      const skill = SKILL_BY_ID.get(this.selectedSkill);
      const target = cell.unit ?? null;
      const dist = gridDistance(from, cell);
      if (dist <= skill.range) {
        this.battle.useSkill(unit, skill.id, cell);
        this.flushEvents();
        this.afterAction();
        return;
      }
    }
    const options = reachable(this.battle.board, from, unit.move, unit.team);
    if (options.includes(cell)) {
      this.battle.moveTo(unit, cell);
      this.flushEvents();
      this.afterAction();
    } else if (cell.unit && cell.unit.team === 'player' && cell.unit !== unit) {
      // Inspect an ally: show its card in the footer.
      this.inspected = cell.unit;
    }
    this.updateOverlay();
  }

  onFooterClick(x, y) {
    const active = this.battle?.active;
    if (!active || active.team !== 'player') return;
    const y0 = this.renderer.height - 70;
    if (y < y0) return;
    const skills = (active.skills ?? []).map((id) => SKILL_BY_ID.get(id)).filter(Boolean);
    const x0 = 340;
    const bw = Math.min(150, (this.renderer.width - x0 - 10 - 90) / Math.max(1, skills.length));
    skills.forEach((skill, i) => {
      const sx = x0 + i * (bw + 6);
      if (x >= sx && x <= sx + bw) {
        this.selectedSkill = this.selectedSkill === skill.id ? null : skill.id;
        this.updateOverlay();
      }
    });
  }

  onSkillKey(index) {
    const active = this.battle?.active;
    if (!active || active.team !== 'player') return;
    const id = active.skills?.[index];
    if (!id) return;
    this.selectedSkill = this.selectedSkill === id ? null : id;
    this.updateOverlay();
  }

  onWait() {
    if (this.screen === 'battle' && this.battle && !this.battle.over) {
      const unit = this.battle.active;
      if (!unit || unit.team !== 'player') return;
      unit.ap = Math.min(unit.maxAp, unit.ap + 1);
      this.battle.push({ type: 'wait', unit, text: `${unit.name} waits.` });
      this.battle.nextTurn();
      this.flushEvents();
      this.afterAction();
    }
  }

  onCycle() {
    if (this.screen !== 'battle' || !this.battle || this.battle.over) return;
    // Cycle the party's unspent units: hand the turn to the next player unit with AP.
    const players = this.battle.units.filter((u) => u.team === 'player' && alive(u) && u.ap > 0);
    if (players.length < 2) return;
    const active = this.battle.active;
    const index = players.indexOf(active);
    const next = players[(index + 1) % players.length];
    this.battle.active = next;
    this.battle.push({ type: 'turn', unit: next, text: `Turn passed to ${next.name}.` });
  }

  onSpace() {
    this.intro = 1;
  }

  onEscape() {
    if (this.screen === 'battle') this.screen = 'campaign';
    else if (this.screen === 'campaign') this.screen = 'title';
  }

  onRestart() {
    if (this.screen === 'victory' || this.screen === 'battle' || this.screen === 'defeat') {
      if (this.screen === 'victory' && this.run.mapIndex < CAMPAIGN.length - 1) {
        this.run.mapIndex += 1;
        this.startBattle();
      } else {
        this.startBattle();
      }
    }
  }

  toggleMenu() {
    if (this.screen === 'battle') this.menuOpen = !this.menuOpen;
  }

  cameraPan(dx, dy) {
    this.renderer.camera.x -= dx * 30;
    this.renderer.camera.y -= dy * 15;
  }

  updateOverlay() {
    if (!this.battle) return;
    const unit = this.battle.active;
    const overlay = { move: [], target: [], hover: this.hoverCell ?? null, telegraph: this.battle.boss?.telegraph ? this.battle.cellOf(this.battle.boss) : null };
    if (unit && unit.team === 'player' && !this.battle.over) {
      const from = this.battle.cellOf(unit);
      if (this.selectedSkill) {
        const skill = SKILL_BY_ID.get(this.selectedSkill);
        if (skill) overlay.target = this.battle.board.cells.filter((c) => gridDistance(from, c) <= skill.range && gridDistance(from, c) > 0);
      } else {
        overlay.move = reachable(this.battle.board, from, unit.move, unit.team);
      }
    }
    this.renderer.overlay = overlay;
  }

  flushEvents() {
    if (!this.battle) return;
    const pending = this.battle.events.splice(0);
    this.renderer.playEvents(pending);
  }

  afterAction() {
    if (!this.battle) return;
    this.selectedSkill = null;
    // If the turn ended, start the next player turn automatically.
    const active = this.battle.active;
    if (active && active.team === 'player' && active.ap > 0 && !active.acted) {
      this.updateOverlay();
      return;
    }
    this.updateOverlay();
    if (this.battle.over === 'win') {
      this.run.wins += 1;
      this.run.gold += 40;
      this.screen = 'victory';
    } else if (this.battle.over === 'lose') {
      this.screen = 'defeat';
    }
  }

  onCampaignClick() {
    // Only the next uncleared map is clickable on the campaign screen.
    this.run.mapIndex = Math.min(CAMPAIGN.length - 1, this.run.mapIndex);
    this.startBattle();
  }

  startBattle() {
    const map = CAMPAIGN[this.run.mapIndex] ?? CAMPAIGN[0];
    this.run.chapter = map.chapter;
    this.battle = new Battle(map, { seed: Math.floor(this.time * 7) + 3, level: 1 + Math.floor(map.chapter / 2), relics: this.run.relics });
    this.screen = 'battle';
    this.selectedSkill = this.battle.active?.skills?.[0] ?? null;
    this.updateOverlay();
    this.flushEvents();
  }
}

// ---- title and menu screens -------------------------------------------------------

function drawTitle(renderer, time, intro) {
  const r = renderer;
  const ctx = r.ctx;
  const cx = r.width / 2;
  const cy = r.height / 2 - 30;
  ctx.save();
  ctx.textAlign = 'center';
  // A submerged title: a big bright word with a dark reflection under it.
  ctx.font = `bold ${Math.min(64, r.width / 10)}px "Trebuchet MS", sans-serif`;
  ctx.fillStyle = 'rgba(27,59,74,0.18)';
  ctx.fillText('BRIGHTWATER', cx, cy + 8);
  ctx.fillText('RISE', cx, cy + 8 + Math.min(64, r.width / 10));
  const wob = Math.sin(time / 40) * 2;
  ctx.fillStyle = '#17607a';
  ctx.fillText('BRIGHTWATER', cx, cy + wob);
  ctx.fillStyle = '#2f8fc0';
  ctx.fillText('RISE', cx, cy + Math.min(64, r.width / 10) + wob);
  ctx.font = '13px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#4a6b78';
  ctx.fillText('A turn-based tactics game on a rising sea', cx, cy + Math.min(64, r.width / 10) + 40);
  ctx.fillStyle = '#1b3b4a';
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.fillText('Click to begin', cx, cy + Math.min(64, r.width / 10) + 78);
  // The content ledger: the promise's own counts, at the foot of the screen.
  ctx.font = '11px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#4a6b78';
  ctx.fillText(contentLedger(), cx, r.height - 36);
  ctx.restore();
}

function drawCampaign(renderer, campaign) {
  const r = renderer;
  const ctx = r.ctx;
  ctx.save();
  ctx.fillStyle = 'rgba(248,253,252,0.92)';
  ctx.strokeStyle = 'rgba(27,59,74,0.18)';
  const w = Math.min(720, r.width - 40);
  const x = (r.width - w) / 2;
  const y = 40;
  roundRect(ctx, x, y, w, r.height - 80, 14);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1b3b4a';
  ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
  ctx.fillText('The Rising Reef', x + 24, y + 40);
  ctx.font = '12px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#4a6b78';
  ctx.fillText('8 chapters · 24 maps · 10 bosses · click any cleared or open chapter to sail on', x + 24, y + 62);
  // 8 chapter cards in a grid.
  const cols = Math.min(4, Math.floor((w - 48) / 170));
  campaign.chapters.forEach((ch, i) => {
    const cw = (w - 48 - (cols - 1) * 14) / cols;
    const cx = x + 24 + (i % cols) * (cw + 14);
    const cy = y + 84 + Math.floor(i / cols) * 96;
    const locked = ch.locked;
    ctx.fillStyle = locked ? 'rgba(27,59,74,0.06)' : ch.cleared === ch.maps.length ? 'rgba(63,191,127,0.18)' : 'rgba(240,176,64,0.16)';
    ctx.strokeStyle = locked ? 'rgba(27,59,74,0.12)' : 'rgba(27,59,74,0.3)';
    roundRect(ctx, cx, cy, cw, 84, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = locked ? 'rgba(27,59,74,0.4)' : '#1b3b4a';
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.fillText(`Chapter ${ch.chapter}`, cx + 12, cy + 22);
    ctx.font = '11px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#4a6b78';
    ctx.fillText(ch.maps.map((m) => m.name).slice(0, 1).join(''), cx + 12, cy + 40);
    ctx.fillText(`${ch.cleared}/${ch.maps.length} cleared`, cx + 12, cy + 56);
    if (locked) ctx.fillText('locked', cx + 12, cy + 72);
    else if (ch.cleared === ch.maps.length) ctx.fillText('★ chapter cleared', cx + 12, cy + 72);
    else ctx.fillText('▶ next', cx + 12, cy + 72);
  });
  // Medals strip.
  const my = y + 84 + Math.ceil(8 / cols) * 96 + 4;
  ctx.fillStyle = '#1b3b4a';
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText(`Medals ${campaign.earned.length}/${campaign.medals.length}`, x + 24, my + 12);
  campaign.medals.forEach((m, i) => {
    const earned = campaign.earned.includes(m.id);
    const mx = x + 128 + (i % 10) * 56;
    const mrow = my + Math.floor(i / 10) * 46;
    ctx.fillStyle = earned ? '#f0b040' : 'rgba(27,59,74,0.1)';
    ctx.beginPath();
    ctx.arc(mx + 14, mrow + 10, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = earned ? '#1b3b4a' : 'rgba(27,59,74,0.35)';
    ctx.font = '9px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(medalLabel(m.name), mx + 14, mrow + 30);
  });
  // The content ledger at the panel's foot.
  ctx.textAlign = 'left';
  ctx.font = '11px "Trebuchet MS", sans-serif';
  ctx.fillStyle = 'rgba(27,59,74,0.55)';
  ctx.fillText(contentLedger(), x + 24, y + r.height - 80 - 20);
  ctx.restore();
}

function drawVictory(renderer, battle, run) {
  const r = renderer;
  const ctx = r.ctx;
  ctx.save();
  ctx.fillStyle = 'rgba(248,253,252,0.985)';
  roundRect(ctx, r.width / 2 - 230, r.height / 2 - 150, 460, 300, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(27,59,74,0.2)';
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2f8f52';
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.fillText('Victory', r.width / 2, r.height / 2 - 104);
  ctx.fillStyle = '#4a6b78';
  ctx.font = '12px "Trebuchet MS", sans-serif';
  ctx.fillText(battle?.map?.name ?? '', r.width / 2, r.height / 2 - 82);
  ctx.fillStyle = '#1b3b4a';
  ctx.font = '13px "Trebuchet MS", sans-serif';
  const lines = [
    `Kills ${battle?.kills ?? 0} · Best combo ${battle?.bestCombo ?? 0} · Drowns ${battle?.drowns ?? 0}`,
    `Gold ${run.gold} · Relics ${run.relics.length} · Medals ${run.medals.size}`,
    'The tide falls back. For now.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, r.width / 2, r.height / 2 - 30 + i * 26));
  // Medal icons: the run's earned ones first, so the strip matches the count above.
  const medals = [
    ...MEDALS.filter((m) => run.medals.has(m.id)),
    ...MEDALS.filter((m) => !run.medals.has(m.id)),
  ].slice(0, 6);
  medals.forEach((m, i) => {
    const mx = r.width / 2 - 150 + i * 60;
    const earned = run.medals.has(m.id);
    ctx.fillStyle = earned ? '#f0b040' : 'rgba(27,59,74,0.1)';
    ctx.beginPath();
    ctx.arc(mx, r.height / 2 + 70, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = earned ? '#1b3b4a' : 'rgba(27,59,74,0.3)';
    ctx.font = '9px "Trebuchet MS", sans-serif';
    ctx.fillText(medalLabel(m.name), mx, r.height / 2 + 96);
  });
  ctx.fillStyle = '#1b3b4a';
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText('Click to sail on', r.width / 2, r.height / 2 + 130);
  ctx.restore();
}

function drawDefeat(renderer, battle) {
  const r = renderer;
  const ctx = r.ctx;
  ctx.save();
  ctx.fillStyle = 'rgba(248,253,252,0.985)';
  roundRect(ctx, r.width / 2 - 200, r.height / 2 - 90, 400, 180, 16);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#b02e4a';
  ctx.font = 'bold 28px "Trebuchet MS", sans-serif';
  ctx.fillText('The tide wins', r.width / 2, r.height / 2 - 40);
  ctx.fillStyle = '#4a6b78';
  ctx.font = '13px "Trebuchet MS", sans-serif';
  ctx.fillText(`${battle?.map?.name ?? ''}: the reef is under water again.`, r.width / 2, r.height / 2 - 12);
  ctx.fillStyle = '#1b3b4a';
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText('Click to try again', r.width / 2, r.height / 2 + 40);
  ctx.restore();
}

/** A medal's short label: both words when they fit under the icon, else the first. */
function medalLabel(name) {
  const [first, second] = name.split(' ');
  return second && first.length + second.length + 1 <= 12 ? `${first} ${second}` : first;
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
