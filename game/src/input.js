// Input: the mouse for picking tiles and clicking orders, the keyboard for shortcuts.
// Keys: 1-4 pick a skill, W waits, M toggles the menu, R restarts or moves on, Tab cycles
// the active unit's orders, Space skips the intro. A tap works too (touch).

import { screenToTile } from './iso.js';
import { heightOf } from './board.js';

export function attachInput(canvas, game) {
  const state = { mouse: { x: -1, y: -1 }, down: false };

  const pick = (event) => {
    const rect = canvas.getBoundingClientRect();
    const px = (event.clientX ?? event.touches?.[0]?.clientX ?? 0) - rect.left;
    const py = (event.clientY ?? event.touches?.[0]?.clientY ?? 0) - rect.top;
    state.mouse = { x: px, y: py };
    const battle = game.battle;
    if (!battle) return null;
    // Try the highest terrace first, then walk down: the topmost diamond under the point wins.
    let best = null;
    for (let level = 12; level >= 0; level -= 1) {
      const t = screenToTile(px, py, level, { x: game.renderer.camera.x, y: game.renderer.camera.y });
      const cell = battle.board.cells.find((c) => c.x === t.x && c.y === t.y);
      if (cell && heightOf(cell) === level) { best = cell; break; }
    }
    return best;
  };

  canvas.addEventListener('mousemove', (event) => {
    state.mouse = { x: event.offsetX, y: event.offsetY };
    game.onHover(pick(event));
  });
  canvas.addEventListener('mousedown', () => { state.down = true; });
  canvas.addEventListener('mouseup', (event) => {
    state.down = false;
    const cell = pick(event);
    if (cell) game.onClick(cell);
    // The title, campaign and end screens have no board to pick: any click works there.
    else if (game.screen !== 'battle') game.onClick(null);
    else if (state.mouse.y > canvas.clientHeight - 80) game.onFooterClick(state.mouse.x, state.mouse.y);
  });
  canvas.addEventListener('touchstart', (event) => {
    event.preventDefault();
    const cell = pick(event);
    if (cell) game.onClick(cell);
    else if (game.screen !== 'battle') game.onClick(null);
  }, { passive: false });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (['1', '2', '3', '4'].includes(key)) game.onSkillKey(Number(key) - 1);
    else if (key === 'w') game.onWait();
    else if (key === 'm') game.toggleMenu();
    else if (key === 'r') game.onRestart();
    else if (key === 'tab') { event.preventDefault(); game.onCycle(); }
    else if (key === ' ') { event.preventDefault(); game.onSpace(); }
    else if (key === 'escape') game.onEscape();
    else if (key === 'arrowleft' || key === 'a') game.cameraPan(-1, 0);
    else if (key === 'arrowright' || key === 'd') game.cameraPan(1, 0);
    else if (key === 'arrowup' || key === 'w') { if (!event.repeat && game.isUp) game.cameraPan(0, -1); }
    else if (key === 'arrowdown' || key === 's') game.cameraPan(0, 1);
  });
}
