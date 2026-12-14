// Board/Grid logic - pathfinding, valid moves, line of sight
import { GRID_SIZE, TERRAIN } from './constants.js';

export class Board {
  constructor() {
    this.tiles = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(TERRAIN.NONE));
    this.units = new Map(); // key: "x,y" -> unit
  }

  setTerrain(x, y, terrain) {
    if (this.inBounds(x, y)) this.tiles[y][x] = terrain;
  }

  getTerrain(x, y) {
    if (!this.inBounds(x, y)) return TERRAIN.WALL;
    return this.tiles[y][x];
  }

  inBounds(x, y) {
    return x >= 0 && x < GRID_SIZE && y >= 0 && y < GRID_SIZE;
  }

  placeUnit(unit) {
    this.units.set(`${unit.x},${unit.y}`, unit);
  }

  removeUnit(unit) {
    this.units.delete(`${unit.x},${unit.y}`);
  }

  getUnitAt(x, y) {
    return this.units.get(`${x},${y}`) || null;
  }

  moveUnit(unit, newX, newY) {
    this.units.delete(`${unit.x},${unit.y}`);
    unit.x = newX;
    unit.y = newY;
    this.units.set(`${newX},${newY}`, unit);
  }

  getUnitsByTeam(team) {
    const result = [];
    for (const unit of this.units.values()) {
      if (unit.team === team && !unit.isDead) result.push(unit);
    }
    return result;
  }

  getAllUnits() {
    return Array.from(this.units.values()).filter(u => !u.isDead);
  }

  // BFS for move range
  getMoveRange(unit, maxMove = null) {
    const move = maxMove !== null ? maxMove : unit.move;
    const visited = new Map();
    const queue = [{ x: unit.x, y: unit.y, dist: 0, path: [] }];
    visited.set(`${unit.x},${unit.y}`, 0);

    const moves = [];
    while (queue.length > 0) {
      const { x, y, dist, path } = queue.shift();
      if (dist > 0) moves.push({ x, y, dist, path });
      if (dist >= move) continue;

      for (const [dx, dy] of [[0,1],[1,0],[0,-1],[-1,0]]) {
        const nx = x + dx, ny = y + dy;
        if (!this.inBounds(nx, ny)) continue;
        if (this.getTerrain(nx, ny) === TERRAIN.WALL) continue;
        const other = this.getUnitAt(nx, ny);
        if (other && other !== unit) continue; // can't move through units
        const key = `${nx},${ny}`;
        if (!visited.has(key) || visited.get(key) > dist + 1) {
          visited.set(key, dist + 1);
          queue.push({ x: nx, y: ny, dist: dist + 1, path: [...path, { x: nx, y: ny }] });
        }
      }
    }
    return moves;
  }

  // Get attack range (tiles that can be attacked)
  getAttackRange(unit) {
    const range = unit.range;
    const targets = [];
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        const dist = Math.abs(x - unit.x) + Math.abs(y - unit.y);
        if (dist > 0 && dist <= range && this.hasLineOfSight(unit.x, unit.y, x, y)) {
          const target = this.getUnitAt(x, y);
          if (target && target.team !== unit.team && !target.isDead) {
            targets.push({ x, y, unit: target, dist });
          }
        }
      }
    }
    return targets;
  }

  // Get heal range
  getHealRange(unit) {
    if (!unit.heal) return [];
    const range = unit.range;
    const targets = [];
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        const dist = Math.abs(x - unit.x) + Math.abs(y - unit.y);
        if (dist > 0 && dist <= range) {
          const target = this.getUnitAt(x, y);
          if (target && target.team === unit.team && !target.isDead && target.hp < target.maxHp) {
            targets.push({ x, y, unit: target, dist });
          }
        }
      }
    }
    return targets;
  }

  // Bresenham line of sight
  hasLineOfSight(x0, y0, x1, y1) {
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    let x = x0, y = y0;

    while (true) {
      if (x === x1 && y === y1) break;
      // Check intermediate tiles for cover/wall
      if (x !== x0 || y !== y0) {
        const terrain = this.getTerrain(x, y);
        if (terrain === TERRAIN.WALL) return false;
        // Cover blocks line of sight for ranged units beyond it
        if (terrain === TERRAIN.COVER) {
          const distToTarget = Math.abs(x1 - x) + Math.abs(y1 - y);
          const distFromSource = Math.abs(x - x0) + Math.abs(y - y0);
          if (distFromSource > 1 && distToTarget > 1) return false;
        }
      }
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x += sx; }
      if (e2 < dx) { err += dx; y += sy; }
    }
    return true;
  }

  // Find path from unit to target (for AI)
  findPath(startX, startY, targetX, targetY, ignoreUnit = null) {
    const queue = [{ x: startX, y: startY, path: [] }];
    const visited = new Set([`${startX},${startY}`]);

    while (queue.length > 0) {
      const { x, y, path } = queue.shift();
      if (x === targetX && y === targetY) return path;

      for (const [dx, dy] of [[0,1],[1,0],[0,-1],[-1,0]]) {
        const nx = x + dx, ny = y + dy;
        const key = `${nx},${ny}`;
        if (!this.inBounds(nx, ny)) continue;
        if (visited.has(key)) continue;
        if (this.getTerrain(nx, ny) === TERRAIN.WALL) continue;
        const unit = this.getUnitAt(nx, ny);
        if (unit && unit !== ignoreUnit && !(nx === targetX && ny === targetY)) continue;
        visited.add(key);
        queue.push({ x: nx, y: ny, path: [...path, { x: nx, y: ny }] });
      }
    }
    return null;
  }

  // Check if position is adjacent to target
  isAdjacent(x1, y1, x2, y2) {
    return Math.abs(x1 - x2) + Math.abs(y1 - y2) === 1;
  }

  clone() {
    const board = new Board();
    board.tiles = this.tiles.map(row => [...row]);
    for (const unit of this.units.values()) {
      board.placeUnit(unit.clone());
    }
    return board;
  }
}