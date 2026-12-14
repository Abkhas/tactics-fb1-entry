// Boot: make the game on the canvas in index.html.
import { Game } from './main.js';

const canvas = document.getElementById('board');
const game = new Game(canvas);
window.game = game;
