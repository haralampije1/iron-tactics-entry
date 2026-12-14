// UI management
import { PHASE, UNIT_TYPES, TEAM, CAMPAIGN_MISSIONS } from './constants.js';

export class UI {
  constructor(game) {
    this.game = game;
    this.turnInfoEl = document.getElementById('turnInfo');
    this.unitInfoEl = document.getElementById('unitInfo');
    this.actionBarEl = document.getElementById('actionBar');
    this.logEl = document.getElementById('log');
    this.menuEl = document.getElementById('menu');
    this.victoryEl = document.getElementById('victory');
    this.victoryTitleEl = this.victoryEl.querySelector('h1');
  }

  update() {
    this.updateTurnInfo();
    this.updateUnitInfo();
    this.updateActionBar();
    this.updateLog();
  }

  updateTurnInfo() {
    const playerAlive = this.game.playerUnits.filter(u => !u.isDead).length;
    const enemyAlive = this.game.enemyUnits.filter(u => !u.isDead).length;

    let html = `<div class="stat"><span class="stat-label">Turn:</span> <span class="stat-value">${this.game.turnCount}</span></div>`;
    html += `<div class="stat"><span class="stat-label">Your Units:</span> <span class="stat-value">${playerAlive}</span></div>`;
    html += `<div class="stat"><span class="stat-label">Enemy Units:</span> <span class="stat-value">${enemyAlive}</span></div>`;

    if (this.game.isSkirmish) {
      html += `<div class="stat"><span class="stat-label">Mode:</span> <span class="stat-value">Skirmish</span></div>`;
    } else {
      const mission = CAMPAIGN_MISSIONS[this.game.currentMission];
      if (mission) {
        html += `<div class="stat"><span class="stat-label">Mission:</span> <span class="stat-value">${mission.name}</span></div>`;
      }
    }

    this.turnInfoEl.innerHTML = html;
  }

  updateUnitInfo() {
    if (!this.game.selectedUnit) {
      this.unitInfoEl.innerHTML = '<span style="color: #8a8a9a;">Select a unit to see details</span>';
      return;
    }

    const unit = this.game.selectedUnit;
    const typeNames = {
      [UNIT_TYPES.KNIGHT]: 'Knight',
      [UNIT_TYPES.ARCHER]: 'Archer',
      [UNIT_TYPES.MAGE]: 'Mage',
      [UNIT_TYPES.HEALER]: 'Healer'
    };

    const hpPct = Math.round(unit.getHpPercent() * 100);
    const hpColor = unit.getHpColor();

    let html = `<div class="unit-name">${typeNames[unit.type]}</div>`;
    html += `<div class="unit-type">${unit.team === TEAM.PLAYER ? 'Your Unit' : 'Enemy Unit'}</div>`;
    html += `<div class="hp-bar"><div class="hp-fill" style="width: ${hpPct}%; background: ${hpColor}"></div></div>`;
    html += `<div style="margin-top: 4px; font-size: 12px;">HP: ${unit.hp} / ${unit.maxHp} (${hpPct}%)</div>`;
    html += `<div style="margin-top: 4px; font-size: 12px;">AP: ${unit.ap} / ${unit.maxAp}</div>`;
    html += `<div style="margin-top: 4px; font-size: 12px;">Move: ${unit.move} | Range: ${unit.range} | DMG: ${unit.damage}${unit.heal ? ` | Heal: ${unit.heal}` : ''}</div>`;

    this.unitInfoEl.innerHTML = html;
  }

  updateActionBar() {
    if (this.game.phase !== PHASE.PLAYER_TURN || !this.game.selectedUnit) {
      this.actionBarEl.innerHTML = '';
      return;
    }

    const unit = this.game.selectedUnit;
    let html = '';

    if (unit.canMove() && this.game.moveHighlights.length > 0) {
      html += `<button class="btn" data-action="move">Move (${unit.move} tiles)</button>`;
    }

    if (unit.ap > 0 && this.game.attackHighlights.length > 0) {
      html += `<button class="btn primary" data-action="attack">Attack (${unit.damage} dmg)</button>`;
    }

    if (unit.ap > 0 && unit.heal && this.game.healHighlights.length > 0) {
      html += `<button class="btn" data-action="heal">Heal (+${unit.heal} HP)</button>`;
    }

    if (unit.ap > 0) {
      html += `<button class="btn danger" data-action="wait">Wait</button>`;
    }

    html += `<button class="btn" data-action="deselect">Cancel</button>`;

    this.actionBarEl.innerHTML = html;

    // Add deselect handler
    this.actionBarEl.querySelector('[data-action="deselect"]').addEventListener('click', () => {
      this.game.deselectUnit();
      this.update();
    });
  }

  updateLog() {
    if (this.game.actionLog.length === 0) {
      this.logEl.style.display = 'none';
      return;
    }
    this.logEl.style.display = 'block';
    this.logEl.innerHTML = this.game.actionLog.slice(-10).map(entry =>
      `<div class="log-entry ${entry.type}">[Turn ${entry.turn}] ${entry.message}</div>`
    ).join('');
    this.logEl.scrollTop = this.logEl.scrollHeight;
  }

  updateMissionInfo(mission) {
    // Could show mission briefing
  }

  showGame() {
    this.menuEl.classList.add('hidden');
    this.victoryEl.classList.remove('show');
    this.victoryEl.classList.remove('victory', 'defeat');
  }

  showMenu() {
    this.menuEl.classList.remove('hidden');
    this.victoryEl.classList.remove('show');
  }

  showVictory(victory) {
    this.victoryEl.classList.add('show');
    this.victoryEl.classList.add(victory ? 'victory' : 'defeat');
    this.victoryTitleEl.textContent = victory ? 'VICTORY!' : 'DEFEAT!';
  }

  showCampaignComplete() {
    this.victoryEl.classList.add('show');
    this.victoryEl.classList.add('victory');
    this.victoryTitleEl.textContent = 'CAMPAIGN COMPLETE!';
    document.getElementById('replayBtn').textContent = 'Play Again';
    document.getElementById('menuBtn').textContent = 'Main Menu';
  }
}