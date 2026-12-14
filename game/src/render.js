// Rendering system
import { GRID_SIZE, TILE_SIZE, COLORS, TERRAIN, UNIT_TYPES, TEAM, PHASE, CAMPAIGN_MISSIONS } from './constants.js';

export class Renderer {
  constructor(canvas, game) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.game = game;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
    this.calculateScale();
  }

  calculateScale() {
    const boardPx = GRID_SIZE * TILE_SIZE;
    const padding = 40;
    const availableW = this.canvas.width - padding * 2;
    const availableH = this.canvas.height - padding * 2;
    this.scale = Math.min(availableW / boardPx, availableH / boardPx, 1);
    this.offsetX = (this.canvas.width - boardPx * this.scale) / 2;
    this.offsetY = (this.canvas.height - boardPx * this.scale) / 2;
  }

  render() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.fillStyle = COLORS.bg;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.drawGrid();
    this.drawTerrain();
    this.drawHighlights();
    this.drawUnits();
    this.drawSelection();
  }

  drawGrid() {
    const ts = TILE_SIZE * this.scale;
    this.ctx.strokeStyle = COLORS.grid;
    this.ctx.lineWidth = 1 * this.scale;

    for (let i = 0; i <= GRID_SIZE; i++) {
      const x = this.offsetX + i * ts;
      const y = this.offsetY + i * ts;
      this.ctx.beginPath();
      this.ctx.moveTo(x, this.offsetY);
      this.ctx.lineTo(x, this.offsetY + GRID_SIZE * ts);
      this.ctx.stroke();
      this.ctx.beginPath();
      this.ctx.moveTo(this.offsetX, y);
      this.ctx.lineTo(this.offsetX + GRID_SIZE * ts, y);
      this.ctx.stroke();
    }
  }

  drawTerrain() {
    const ts = TILE_SIZE * this.scale;
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        const terrain = this.game.board.getTerrain(x, y);
        const px = this.offsetX + x * ts;
        const py = this.offsetY + y * ts;

        if (terrain === TERRAIN.WALL) {
          this.ctx.fillStyle = '#1a1a3a';
          this.ctx.fillRect(px, py, ts, ts);
          // Wall pattern
          this.ctx.fillStyle = '#2a2a5a';
          for (let i = 0; i < 3; i++) {
            this.ctx.fillRect(px + i * 4 * this.scale, py, 2 * this.scale, ts);
          }
        } else if (terrain === TERRAIN.COVER) {
          this.ctx.fillStyle = 'rgba(100, 100, 150, 0.3)';
          this.ctx.fillRect(px + 2 * this.scale, py + 2 * this.scale, ts - 4 * this.scale, ts - 4 * this.scale);
          // Cover indicator
          this.ctx.fillStyle = '#5a5a7a';
          this.ctx.fillRect(px + ts * 0.3, py + ts * 0.3, ts * 0.4, ts * 0.4);
        }
      }
    }
  }

  drawHighlights() {
    const ts = TILE_SIZE * this.scale;

    // Move highlights
    for (const h of this.game.moveHighlights) {
      const px = this.offsetX + h.x * ts;
      const py = this.offsetY + h.y * ts;
      this.ctx.fillStyle = 'rgba(74, 217, 144, 0.3)';
      this.ctx.fillRect(px + 2, py + 2, ts - 4, ts - 4);
      this.ctx.strokeStyle = '#4ad990';
      this.ctx.lineWidth = 2 * this.scale;
      this.ctx.strokeRect(px + 2, py + 2, ts - 4, ts - 4);
    }

    // Attack highlights
    for (const h of this.game.attackHighlights) {
      const px = this.offsetX + h.x * ts;
      const py = this.offsetY + h.y * ts;
      this.ctx.fillStyle = 'rgba(217, 74, 74, 0.3)';
      this.ctx.fillRect(px + 2, py + 2, ts - 4, ts - 4);
      // Crosshair
      this.ctx.strokeStyle = '#d94a4a';
      this.ctx.lineWidth = 2 * this.scale;
      this.ctx.beginPath();
      this.ctx.moveTo(px + ts * 0.2, py + ts * 0.5);
      this.ctx.lineTo(px + ts * 0.8, py + ts * 0.5);
      this.ctx.moveTo(px + ts * 0.5, py + ts * 0.2);
      this.ctx.lineTo(px + ts * 0.5, py + ts * 0.8);
      this.ctx.stroke();
    }

    // Heal highlights
    for (const h of this.game.healHighlights) {
      const px = this.offsetX + h.x * ts;
      const py = this.offsetY + h.y * ts;
      this.ctx.fillStyle = 'rgba(74, 144, 217, 0.3)';
      this.ctx.fillRect(px + 2, py + 2, ts - 4, ts - 4);
      // Plus sign
      this.ctx.strokeStyle = '#4a90d9';
      this.ctx.lineWidth = 2 * this.scale;
      this.ctx.beginPath();
      this.ctx.moveTo(px + ts * 0.5, py + ts * 0.2);
      this.ctx.lineTo(px + ts * 0.5, py + ts * 0.8);
      this.ctx.moveTo(px + ts * 0.2, py + ts * 0.5);
      this.ctx.lineTo(px + ts * 0.8, py + ts * 0.5);
      this.ctx.stroke();
    }
  }

  drawUnits() {
    const ts = TILE_SIZE * this.scale;
    for (const unit of this.game.board.getAllUnits()) {
      const px = this.offsetX + unit.x * ts;
      const py = this.offsetY + unit.y * ts;
      const centerX = px + ts / 2;
      const centerY = py + ts / 2;
      const radius = ts * 0.35;

      // Shadow
      this.ctx.fillStyle = 'rgba(0,0,0,0.3)';
      this.ctx.beginPath();
      this.ctx.ellipse(centerX, py + ts * 0.9, radius * 0.7, radius * 0.2, 0, 0, Math.PI * 2);
      this.ctx.fill();

      // Unit body
      const teamColor = unit.team === TEAM.PLAYER ? COLORS.playerTeam : COLORS.enemyTeam;
      const gradient = this.ctx.createRadialGradient(
        centerX - radius * 0.3, centerY - radius * 0.3, 0,
        centerX, centerY, radius
      );
      gradient.addColorStop(0, unit.color);
      gradient.addColorStop(1, teamColor);
      this.ctx.fillStyle = gradient;
      this.ctx.beginPath();
      this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      this.ctx.fill();

      // Unit border
      this.ctx.strokeStyle = unit.team === TEAM.PLAYER ? '#6ab0ff' : '#ff6a6a';
      this.ctx.lineWidth = 2 * this.scale;
      this.ctx.stroke();

      // Unit type icon
      this.drawUnitIcon(unit, centerX, centerY, radius);

      // HP bar
      this.drawHpBar(unit, px, py - 8 * this.scale, ts);

      // AP indicators
      this.drawApIndicators(unit, px, py + ts + 4 * this.scale);

      // Dead units
      if (unit.isDead) {
        this.ctx.fillStyle = 'rgba(0,0,0,0.7)';
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.strokeStyle = '#555';
        this.ctx.lineWidth = 3 * this.scale;
        this.ctx.beginPath();
        this.ctx.moveTo(centerX - radius * 0.5, centerY - radius * 0.5);
        this.ctx.lineTo(centerX + radius * 0.5, centerY + radius * 0.5);
        this.ctx.moveTo(centerX + radius * 0.5, centerY - radius * 0.5);
        this.ctx.lineTo(centerX - radius * 0.5, centerY + radius * 0.5);
        this.ctx.stroke();
      }
    }
  }

  drawUnitIcon(unit, cx, cy, radius) {
    this.ctx.fillStyle = '#fff';
    this.ctx.font = `bold ${radius * 0.7}px system-ui`;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';

    const icons = {
      [UNIT_TYPES.KNIGHT]: '♟',
      [UNIT_TYPES.ARCHER]: '⌖',
      [UNIT_TYPES.MAGE]: '✦',
      [UNIT_TYPES.HEALER]: '✚'
    };

    this.ctx.fillText(icons[unit.type] || '?', cx, cy + radius * 0.1);
  }

  drawHpBar(unit, x, y, width) {
    const pct = unit.getHpPercent();
    const barW = width * pct;
    const barH = 4 * this.scale;

    // Background
    this.ctx.fillStyle = '#1a1a3a';
    this.ctx.fillRect(x, y, width, barH);

    // Fill
    const gradient = this.ctx.createLinearGradient(x, y, x + width, y);
    gradient.addColorStop(0, unit.getHpColor());
    gradient.addColorStop(1, unit.getHpColor());
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(x, y, barW, barH);

    // Border
    this.ctx.strokeStyle = '#3a3a5a';
    this.ctx.lineWidth = 1 * this.scale;
    this.ctx.strokeRect(x, y, width, barH);
  }

  drawApIndicators(unit, x, y) {
    const dotSize = 6 * this.scale;
    const spacing = 8 * this.scale;
    for (let i = 0; i < unit.maxAp; i++) {
      this.ctx.fillStyle = i < unit.ap ? '#4a90d9' : '#2a2a4a';
      this.ctx.beginPath();
      this.ctx.arc(x + i * spacing + dotSize / 2, y + dotSize / 2, dotSize / 2, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.strokeStyle = '#3a3a5a';
      this.ctx.lineWidth = 1 * this.scale;
      this.ctx.stroke();
    }
  }

  drawSelection() {
    if (!this.game.selectedUnit) return;
    const unit = this.game.selectedUnit;
    const ts = TILE_SIZE * this.scale;
    const px = this.offsetX + unit.x * ts;
    const py = this.offsetY + unit.y * ts;

    // Selection ring
    this.ctx.strokeStyle = '#ffff88';
    this.ctx.lineWidth = 3 * this.scale;
    this.ctx.setLineDash([8 * this.scale, 4 * this.scale]);
    this.ctx.beginPath();
    this.ctx.arc(px + ts / 2, py + ts / 2, ts * 0.5, 0, Math.PI * 2);
    this.ctx.stroke();
    this.ctx.setLineDash([]);

    // Pulsing effect
    const pulse = Math.sin(Date.now() / 200) * 0.1 + 0.9;
    this.ctx.strokeStyle = `rgba(255, 255, 136, ${pulse})`;
    this.ctx.lineWidth = 2 * this.scale;
    this.ctx.beginPath();
    this.ctx.arc(px + ts / 2, py + ts / 2, ts * 0.55 * pulse, 0, Math.PI * 2);
    this.ctx.stroke();
  }

  // Screen to board coordinates
  screenToBoard(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const ts = TILE_SIZE * this.scale;
    const bx = Math.floor((x - this.offsetX) / ts);
    const by = Math.floor((y - this.offsetY) / ts);
    if (bx >= 0 && bx < GRID_SIZE && by >= 0 && by < GRID_SIZE) {
      return { x: bx, y: by };
    }
    return null;
  }
}