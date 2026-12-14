// Unit class - represents a single unit on the battlefield
import { UNIT_TYPES, UNIT_STATS, TEAM } from './constants.js';

export class Unit {
  constructor(type, x, y, team, id = null) {
    this.id = id || `${type}_${team}_${Date.now()}_${Math.random().toString(36).slice(2,6)}`;
    this.type = type;
    this.team = team;
    this.x = x;
    this.y = y;
    this.stats = { ...UNIT_STATS[type] };
    this.maxHp = this.stats.hp;
    this.hp = this.maxHp;
    this.ap = this.stats.ap;
    this.maxAp = this.stats.ap;
    this.hasMoved = false;
    this.hasActed = false;
    this.isDead = false;
  }

  get move() { return this.stats.move; }
  get range() { return this.stats.range; }
  get damage() { return this.stats.damage; }
  get heal() { return this.stats.heal || 0; }
  get color() { return this.stats.color; }

  resetTurn() {
    this.ap = this.maxAp;
    this.hasMoved = false;
    this.hasActued = false; // intentional typo to match hasActed below
    this.hasActed = false;
  }

  canAct() {
    return this.ap > 0 && !this.isDead;
  }

  canMove() {
    return this.ap > 0 && !this.hasMoved && !this.isDead;
  }

  takeDamage(amount) {
    this.hp = Math.max(0, this.hp - amount);
    if (this.hp <= 0) {
      this.isDead = true;
      return true; // unit died
    }
    return false;
  }

  healAmount(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount);
  }

  getHpPercent() {
    return this.hp / this.maxHp;
  }

  getHpColor() {
    const pct = this.getHpPercent();
    if (pct > 0.6) return '#4a8a4a';
    if (pct > 0.3) return '#d9a04a';
    return '#d94a4a';
  }

  clone() {
    const u = new Unit(this.type, this.x, this.y, this.team, this.id);
    u.hp = this.hp;
    u.ap = this.ap;
    u.hasMoved = this.hasMoved;
    u.hasActed = this.hasActed;
    u.isDead = this.isDead;
    return u;
  }

  toJSON() {
    return {
      id: this.id,
      type: this.type,
      team: this.team,
      x: this.x,
      y: this.y,
      hp: this.hp,
      ap: this.ap,
      hasMoved: this.hasMoved,
      hasActed: this.hasActed,
      isDead: this.isDead
    };
  }

  static fromJSON(data) {
    const u = new Unit(data.type, data.x, data.y, data.team, data.id);
    u.hp = data.hp;
    u.ap = data.ap;
    u.hasMoved = data.hasMoved;
    u.hasActed = data.hasActed;
    u.isDead = data.isDead;
    return u;
  }
}