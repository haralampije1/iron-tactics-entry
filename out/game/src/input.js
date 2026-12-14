// Input handling
import { PHASE } from './constants.js';

export class InputHandler {
  constructor(game, renderer, ui) {
    this.game = game;
    this.renderer = renderer;
    this.ui = ui;
    this.setupEventListeners();
  }

  setupEventListeners() {
    // Canvas click
    this.renderer.canvas.addEventListener('click', (e) => this.handleClick(e));
    this.renderer.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));

    // Keyboard
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));

    // UI buttons
    document.getElementById('startBtn').addEventListener('click', () => this.startCampaign());
    document.getElementById('skirmishBtn').addEventListener('click', () => this.startSkirmish());
    document.getElementById('replayBtn').addEventListener('click', () => this.replay());
    document.getElementById('menuBtn').addEventListener(() => this.returnToMenu());

    // Action buttons (created dynamically)
    document.getElementById('actionBar').addEventListener('click', (e) => {
      if (e.target.classList.contains('btn')) {
        this.handleActionClick(e.target.dataset.action);
      }
    });
  }

  handleClick(e) {
    if (this.game.phase !== PHASE.PLAYER_TURN) return;

    const boardPos = this.renderer.screenToBoard(e.clientX, e.clientY);
    if (!boardPos) return;

    const { x, y } = boardPos;
    const unitAt = this.game.board.getUnitAt(x, y);

    if (this.game.selectedUnit) {
      // Try to move
      if (this.game.moveHighlights.find(h => h.x === x && h.y === y)) {
        this.game.moveUnit(this.game.selectedUnit, x, y);
        this.ui.update();
        return;
      }

      // Try to attack
      if (this.game.attackHighlights.find(h => h.x === x && h.y === y)) {
        const target = this.game.board.getUnitAt(x, y);
        if (target) {
          this.game.attackUnit(this.game.selectedUnit, target);
          this.ui.update();
          return;
        }
      }

      // Try to heal
      if (this.game.healHighlights.find(h => h.x === x && h.y === y)) {
        const target = this.game.board.getUnitAt(x, y);
        if (target) {
          this.game.healUnit(this.game.selectedUnit, target);
          this.ui.update();
          return;
        }
      }

      // Clicked another unit - select it
      if (unitAt && unitAt.team === 'player' && unitAt !== this.game.selectedUnit && unitAt.canAct()) {
        this.game.selectUnit(unitAt);
        this.ui.update();
        return;
      }

      // Clicked empty space or invalid - deselect
      this.game.deselectUnit();
      this.ui.update();
    } else {
      // No unit selected - try to select
      if (unitAt && unitAt.team === 'player' && unitAt.canAct()) {
        this.game.selectUnit(unitAt);
        this.ui.update();
      }
    }
  }

  handleMouseMove(e) {
    // Could add hover effects here
  }

  handleKeyDown(e) {
    if (e.key === 'Escape') {
      if (this.game.selectedUnit) {
        this.game.deselectUnit();
        this.ui.update();
      } else if (this.game.phase === PHASE.PLAYER_TURN) {
        this.game.endTurn();
      }
    }
    if (e.key === ' ' || e.key === 'Enter') {
      if (this.game.phase === PHASE.PLAYER_TURN && !this.game.selectedUnit) {
        this.game.endTurn();
      }
    }
    // Number keys for quick actions
    if (e.key >= '1' && e.key <= '4' && this.game.selectedUnit) {
      const actions = ['move', 'attack', 'heal', 'wait'];
      const idx = parseInt(e.key) - 1;
      if (actions[idx]) this.handleActionClick(actions[idx]);
    }
  }

  handleActionClick(action) {
    if (!this.game.selectedUnit) return;

    switch (action) {
      case 'wait':
        this.game.selectedUnit.ap = 0;
        this.game.deselectUnit();
        this.ui.update();
        break;
      case 'move':
      case 'attack':
      case 'heal':
        // Just show highlights - click on target to execute
        break;
    }
  }

  startCampaign() {
    this.game.currentMission = 0;
    this.game.isSkirmish = false;
    this.loadMission(0);
    this.ui.showGame();
  }

  startSkirmish() {
    this.game.initSkirmish();
    this.ui.showGame();
  }

  loadMission(index) {
    const mission = CAMPAIGN_MISSIONS[index];
    if (mission) {
      this.game.initMission(mission);
      this.ui.updateMissionInfo(mission);
    }
  }

  replay() {
    if (this.game.isSkirmish) {
      this.game.initSkirmish();
    } else {
      this.loadMission(this.game.currentMission);
    }
    this.ui.showGame();
  }

  returnToMenu() {
    this.game.phase = PHASE.MENU;
    this.ui.showMenu();
  }

  nextMission() {
    if (this.game.currentMission < CAMPAIGN_MISSIONS.length - 1) {
      this.game.currentMission++;
      this.loadMission(this.game.currentMission);
    } else {
      // Campaign complete
      this.ui.showCampaignComplete();
    }
  }
}