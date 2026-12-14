// Main game logic - state management, turns, combat resolution
import { GRID_SIZE, TEAM, PHASE, ACTIONS, CAMPAIGN_MISSIONS, SKIRMISH_MAPS, UNIT_TYPES } from './constants.js';
import { Unit } from './unit.js';
import { Board } from './board.js';
import { AI } from './ai.js';

export class Game {
  constructor() {
    this.board = new Board();
    this.ai = new AI(this.board);
    this.phase = PHASE.MENU;
    this.currentMission = 0;
    this.isSkirmish = false;
    this.selectedUnit = null;
    this.moveHighlights = [];
    this.attackHighlights = [];
    this.healHighlights = [];
    this.actionLog = [];
    this.turnCount = 0;
    this.playerUnits = [];
    this.enemyUnits = [];
    this.victory = false;
  }

  // Initialize a mission
  initMission(missionData) {
    this.board = new Board();
    this.ai = new AI(this.board);
    this.selectedUnit = null;
    this.moveHighlights = [];
    this.attackHighlights = [];
    this.healHighlights = [];
    this.actionLog = [];
    this.turnCount = 0;
    this.playerUnits = [];
    this.enemyUnits = [];

    // Add some terrain for variety
    this.addTerrain(missionData.id);

    // Place player units
    for (const uData of missionData.playerUnits) {
      const unit = new Unit(uData.type, uData.x, uData.y, TEAM.PLAYER);
      this.board.placeUnit(unit);
      this.playerUnits.push(unit);
    }

    // Place enemy units
    for (const uData of missionData.enemyUnits) {
      const unit = new Unit(uData.type, uData.x, uData.y, TEAM.ENEMY);
      this.board.placeUnit(unit);
      this.enemyUnits.push(unit);
    }

    this.phase = PHASE.PLAYER_TURN;
    this.startPlayerTurn();
  }

  addTerrain(missionId) {
    // Add some walls and cover based on mission
    if (missionId === 2) {
      // Choke point
      for (let y = 0; y < GRID_SIZE; y++) {
        if (y !== 3 && y !== 4) this.board.setTerrain(3, y, 1); // WALL
      }
      this.board.setTerrain(3, 3, 2); // COVER
      this.board.setTerrain(3, 4, 2); // COVER
    } else if (missionId === 3) {
      // Scattered cover
      this.board.setTerrain(2, 2, 2);
      this.board.setTerrain(2, 5, 2);
      this.board.setTerrain(5, 2, 2);
      this.board.setTerrain(5, 5, 2);
    }
  }

  // Generate random skirmish
  initSkirmish() {
    this.isSkirmish = true;
    const map = SKIRMISH_MAPS[Math.floor(Math.random() * SKIRMISH_MAPS.length)];
    const mission = {
      id: 0,
      name: map.name,
      playerUnits: [],
      enemyUnits: []
    };

    // Randomly place units
    const playerTypes = [UNIT_TYPES.KNIGHT, UNIT_TYPES.ARCHER, UNIT_TYPES.MAGE, UNIT_TYPES.HEALER];
    const enemyTypes = [UNIT_TYPES.KNIGHT, UNIT_TYPES.ARCHER, UNIT_TYPES.MAGE, UNIT_TYPES.HEALER];

    // Player units on left
    for (let i = 0; i < map.playerUnits; i++) {
      const type = playerTypes[Math.floor(Math.random() * playerTypes.length)];
      mission.playerUnits.push({ type, x: Math.floor(Math.random() * 2), y: Math.floor(Math.random() * GRID_SIZE) });
    }

    // Enemy units on right
    for (let i = 0; i < map.enemyUnits; i++) {
      const type = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
      mission.enemyUnits.push({ type, x: GRID_SIZE - 1 - Math.floor(Math.random() * 2), y: Math.floor(Math.random() * GRID_SIZE) });
    }

    this.initMission(mission);
  }

  startPlayerTurn() {
    this.turnCount++;
    this.addLog(`Turn ${this.turnCount} - Your move`, 'system');
    for (const unit of this.playerUnits) {
      if (!unit.isDead) unit.resetTurn();
    }
    this.checkVictory();
  }

  startEnemyTurn() {
    this.phase = PHASE.ENEMY_TURN;
    this.addLog(`Enemy turn`, 'system');
    for (const unit of this.enemyUnits) {
      if (!unit.isDead) unit.resetTurn();
    }

    // Execute AI turns with delay
    this.executeEnemyTurns();
  }

  async executeEnemyTurns() {
    const enemies = this.enemyUnits.filter(u => !u.isDead);
    for (const unit of enemies) {
      if (this.phase !== PHASE.ENEMY_TURN) break;
      await this.executeEnemyUnitTurn(unit);
      if (this.checkVictory()) return;
    }
    if (this.phase === PHASE.ENEMY_TURN) {
      this.phase = PHASE.PLAYER_TURN;
      this.startPlayerTurn();
    }
  }

  async executeEnemyUnitTurn(unit) {
    const action = this.ai.getBestAction(unit);
    if (action.action === ACTIONS.WAIT || action.score <= 1) return;

    if (action.action === ACTIONS.MOVE) {
      this.moveUnit(unit, action.moveX, action.moveY);
      await this.sleep(200);
      // Check for follow-up attack
      if (action.followUp === ACTIONS.ATTACK && action.target && !action.target.isDead) {
        if (this.board.getAttackRange(unit).some(a => a.unit === action.target)) {
          this.attackUnit(unit, action.target);
          await this.sleep(300);
        }
      }
    } else if (action.action === ACTIONS.ATTACK) {
      this.attackUnit(unit, action.target);
      await this.sleep(300);
    } else if (action.action === ACTIONS.HEAL) {
      this.healUnit(unit, action.target);
      await this.sleep(300);
    }
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Unit selection
  selectUnit(unit) {
    if (this.phase !== PHASE.PLAYER_TURN) return false;
    if (unit.team !== TEAM.PLAYER || unit.isDead) return false;
    if (!unit.canAct()) return false;

    this.selectedUnit = unit;
    this.updateHighlights();
    return true;
  }

  deselectUnit() {
    this.selectedUnit = null;
    this.moveHighlights = [];
    this.attackHighlights = [];
    this.healHighlights = [];
  }

  updateHighlights() {
    if (!this.selectedUnit) return;
    this.moveHighlights = this.board.getMoveRange(this.selectedUnit).map(m => ({ x: m.x, y: m.y }));
    this.attackHighlights = this.board.getAttackRange(this.selectedUnit).map(a => ({ x: a.x, y: a.y }));
    this.healHighlights = this.selectedUnit.heal ? this.board.getHealRange(this.selectedUnit).map(h => ({ x: h.x, y: h.y })) : [];
  }

  // Move unit
  moveUnit(unit, x, y) {
    const validMove = this.moveHighlights.find(m => m.x === x && m.y === y);
    if (!validMove) return false;

    this.board.moveUnit(unit, x, y);
    unit.hasMoved = true;
    unit.ap--;
    this.addLog(`${this.getUnitName(unit)} moves to (${x},${y})`, unit.team === TEAM.PLAYER ? 'player' : 'enemy');
    this.updateHighlights();
    return true;
  }

  // Attack
  attackUnit(attacker, target) {
    const validTarget = this.attackHighlights.find(a => a.x === target.x && a.y === target.y);
    if (!validTarget && attacker.team === TEAM.PLAYER) return false;

    const damage = attacker.damage;
    const died = target.takeDamage(damage);
    attacker.hasActed = true;
    attacker.ap--;

    this.addLog(`${this.getUnitName(attacker)} attacks ${this.getUnitName(target)} for ${damage} damage${died ? ' - DESTROYED!' : ''}`, attacker.team === TEAM.PLAYER ? 'player' : 'enemy');

    if (died) {
      this.board.removeUnit(target);
      if (target.team === TEAM.PLAYER) {
        this.playerUnits = this.playerUnits.filter(u => u !== target);
      } else {
        this.enemyUnits = this.enemyUnits.filter(u => u !== target);
      }
    }

    this.checkVictory();
    return true;
  }

  // Heal
  healUnit(healer, target) {
    const validTarget = this.healHighlights.find(h => h.x === target.x && h.y === target.y);
    if (!validTarget) return false;

    const healAmount = healer.heal;
    target.healAmount(healAmount);
    healer.hasActed = true;
    healer.ap--;

    this.addLog(`${this.getUnitName(healer)} heals ${this.getUnitName(target)} for ${healAmount} HP`, 'player');
    return true;
  }

  // End turn
  endTurn() {
    this.deselectUnit();
    if (this.phase === PHASE.PLAYER_TURN) {
      this.startEnemyTurn();
    }
  }

  // Victory check
  checkVictory() {
    const alivePlayers = this.playerUnits.filter(u => !u.isDead).length;
    const aliveEnemies = this.enemyUnits.filter(u => !u.isDead).length;

    if (aliveEnemies === 0) {
      this.victory = true;
      this.phase = PHASE.VICTORY;
      this.addLog('VICTORY! All enemies defeated!', 'system');
      return true;
    }
    if (alivePlayers === 0) {
      this.victory = false;
      this.phase = PHASE.DEFEAT;
      this.addLog('DEFEAT! All your units destroyed!', 'system');
      return true;
    }
    return false;
  }

  getUnitName(unit) {
    const typeNames = {
      [UNIT_TYPES.KNIGHT]: 'Knight',
      [UNIT_TYPES.ARCHER]: 'Archer',
      [UNIT_TYPES.MAGE]: 'Mage',
      [UNIT_TYPES.HEALER]: 'Healer'
    };
    return `${typeNames[unit.type]} (${unit.team})`;
  }

  addLog(message, type = 'system') {
    this.actionLog.push({ message, type, turn: this.turnCount });
    if (this.actionLog.length > 50) this.actionLog.shift();
  }

  // Get game state for saving/loading
  getState() {
    return {
      phase: this.phase,
      currentMission: this.currentMission,
      isSkirmish: this.isSkirmish,
      turnCount: this.turnCount,
      playerUnits: this.playerUnits.map(u => u.toJSON()),
      enemyUnits: this.enemyUnits.map(u => u.toJSON()),
      actionLog: this.actionLog,
      victory: this.victory
    };
  }

  // Load game state
  loadState(state) {
    this.phase = state.phase;
    this.currentMission = state.currentMission;
    this.isSkirmish = state.isSkirmish;
    this.turnCount = state.turnCount;
    this.actionLog = state.actionLog;
    this.victory = state.victory;

    this.board = new Board();
    this.ai = new AI(this.board);
    this.playerUnits = [];
    this.enemyUnits = [];

    for (const uData of state.playerUnits) {
      const unit = Unit.fromJSON(uData);
      this.board.placeUnit(unit);
      this.playerUnits.push(unit);
    }
    for (const uData of state.enemyUnits) {
      const unit = Unit.fromJSON(uData);
      this.board.placeUnit(unit);
      this.enemyUnits.push(unit);
    }
  }
}