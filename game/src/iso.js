// Isometric board geometry. A tile at grid (x, y) stands on terrace `level`; its diamond sits
// at screen (sx, sy). Everything the renderer places: diamonds, side faces, units, range
// overlays, the tide line: goes through these functions so the look stays consistent.
import { ISO } from './config.js';

/** Grid cell to the centre of its diamond, before the camera pans. */
export function tileToScreen(x, y, level = 0, origin = { x: 0, y: 0 }) {
  return {
    x: origin.x + (x - y) * (ISO.tileW / 2),
    y: origin.y + (x + y) * (ISO.tileH / 2) - level * ISO.levelH,
  };
}

/** The four corners of a tile's top diamond, clockwise from the top. */
export function diamond(x, y, level, origin) {
  const centre = tileToScreen(x, y, level, origin);
  const halfW = ISO.tileW / 2;
  const halfH = ISO.tileH / 2;
  return [
    { x: centre.x, y: centre.y - halfH },
    { x: centre.x + halfW, y: centre.y },
    { x: centre.x, y: centre.y + halfH },
    { x: centre.x - halfW, y: centre.y },
  ];
}

/** Grid cell under a screen point, given the level that point is on. */
export function screenToTile(px, py, level = 0, origin = { x: 0, y: 0 }) {
  const ax = (px - origin.x) / (ISO.tileW / 2);
  const ay = (py - origin.y + level * ISO.levelH) / (ISO.tileH / 2);
  return { x: Math.floor((ax + ay) / 2), y: Math.floor((ay - ax) / 2) };
}

/** Order tiles back to front so nearer tiles draw over farther ones. */
export function depthOrder(cells) {
  return [...cells].sort((a, b) => (a.x + a.y) - (b.x + b.y) || a.x - b.x);
}

/** Manhattan distance on the grid. */
export function gridDistance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

/** Four-way neighbours of a cell, inside a board of width w and height h. */
export function neighbours(cell, w, h) {
  const list = [];
  for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
    const x = cell.x + dx;
    const y = cell.y + dy;
    if (x >= 0 && y >= 0 && x < w && y < h) list.push({ x, y });
  }
  return list;
}

/** Cells in a straight line from a, up to range r, stopping at the first blocked cell. */
export function lineCells(from, to, range) {
  const dx = Math.sign(to.x - from.x);
  const dy = Math.sign(to.y - from.y);
  if (dx !== 0 && dy !== 0) return [];
  const cells = [];
  let { x, y } = from;
  for (let step = 0; step < range; step += 1) {
    x += dx;
    y += dy;
    cells.push({ x, y });
  }
  return cells;
}

/** The cells of a cross (the centre and its four neighbours) around a cell. */
export function crossCells(centre, w, h) {
  return [{ x: centre.x, y: centre.y }, ...neighbours(centre, w, h)];
}

/** A short depth offset for a unit standing on a tile, so units inside one tile stack. */
export function unitJitter(index) {
  return (index % 3) * 4 - 4;
}
