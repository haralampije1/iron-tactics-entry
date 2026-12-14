// Main entry point - Iron Tactics
import { Game } from './game.js';
import { Renderer } from './render.js';
import { InputHandler } from './input.js';
import { UI } from './ui.js';
import { PHASE } from './constants.js';

const canvas = document.getElementById('game');

// Initialize game systems
const game = new Game();
const renderer = new Renderer(canvas, game);
const ui = new UI(game);
const input = new InputHandler(game, renderer, ui);

// Game loop
let lastTime = 0;
function gameLoop(time) {
  // Update
  if (game.phase === PHASE.VICTORY) {
    ui.showVictory(true);
  } else if (game.phase === PHASE.DEFEAT) {
    ui.showVictory(false);
  }

  ui.update();
  renderer.render();

  requestAnimationFrame(gameLoop);
}

// Start
requestAnimationFrame(gameLoop);

// Handle visibility change
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    renderer.resize();
  }
});

// Export for debugging
window.game = game;
window.renderer = renderer;
window.ui = ui;