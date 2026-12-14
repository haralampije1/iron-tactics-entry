// AI system for enemy units
import { ACTIONS, UNIT_TYPES } from './constants.js';

export class AI {
  constructor(board) {
    this.board = board;
  }

  // Evaluate a potential action
  evaluateAction(unit, action, target) {
    let score = 0;

    if (action === ACTIONS.ATTACK && target) {
      // Prefer killing blows
      if (target.hp <= unit.damage) score += 100;
      // Damage dealt
      score += Math.min(unit.damage, target.hp) * 3;
      // Prefer attacking weaker units
      score += (target.maxHp - target.hp) * 2;
      // Prefer targeting healers and mages
      if (target.type === UNIT_TYPES.HEALER) score += 20;
      if (target.type === UNIT_TYPES.MAGE) score += 15;
    } else if (action === ACTIONS.HEAL && target) {
      // Heal amount
      score += Math.min(unit.heal, target.maxHp - target.hp) * 4;
      // Prefer healing low HP units
      score += (1 - target.hp / target.maxHp) * 30;
    } else if (action === ACTIONS.MOVE) {
      // Moving is generally lower priority unless it enables attack
      score += 5;
    }

    // Add some randomness for variety
    score += Math.random() * 5;

    return score;
  }

  // Get best action for a unit
  getBestAction(unit) {
    const actions = [];

    // Check attack targets
    const attackTargets = this.board.getAttackRange(unit);
    for (const targetInfo of attackTargets) {
      actions.push({
        action: ACTIONS.ATTACK,
        target: targetInfo.unit,
        targetX: targetInfo.x,
        targetY: targetInfo.y,
        score: this.evaluateAction(unit, ACTIONS.ATTACK, targetInfo.unit)
      });
    }

    // Check heal targets (for healers)
    if (unit.heal) {
      const healTargets = this.board.getHealRange(unit);
      for (const targetInfo of healTargets) {
        actions.push({
          action: ACTIONS.HEAL,
          target: targetInfo.unit,
          targetX: targetInfo.x,
          targetY: targetInfo.y,
          score: this.evaluateAction(unit, ACTIONS.HEAL, targetInfo.unit)
        });
      }
    }

    // Consider moves that get closer to enemies
    if (unit.canMove()) {
      const moveOptions = this.board.getMoveRange(unit);
      const enemies = this.board.getUnitsByTeam('player');
      for (const move of moveOptions) {
        // Check if this move enables an attack
        const tempX = unit.x, tempY = unit.y;
        unit.x = move.x; unit.y = move.y;
        const newAttacks = this.board.getAttackRange(unit);
        unit.x = tempX; unit.y = tempY;

        if (newAttacks.length > 0) {
          for (const atk of newAttacks) {
            actions.push({
              action: ACTIONS.MOVE,
              moveX: move.x,
              moveY: move.y,
              followUp: ACTIONS.ATTACK,
              target: atk.unit,
              score: this.evaluateAction(unit, ACTIONS.ATTACK, atk.unit) + 10 // bonus for move+attack
            });
          }
        } else {
          // Move towards nearest enemy
          let minDist = Infinity;
          for (const enemy of enemies) {
            const dist = Math.abs(move.x - enemy.x) + Math.abs(move.y - enemy.y);
            minDist = Math.min(minDist, dist);
          }
          actions.push({
            action: ACTIONS.MOVE,
            moveX: move.x,
            moveY: move.y,
            score: 10 - minDist * 2
          });
        }
      }
    }

    // Wait action
    actions.push({ action: ACTIONS.WAIT, score: 1 });

    // Sort by score descending
    actions.sort((a, b) => b.score - a.score);
    return actions[0];
  }

  // Execute AI turn for all enemy units
  executeTurn(onAction) {
    const enemies = this.board.getUnitsByTeam('enemy');
    for (const unit of enemies) {
      unit.resetTurn();
      while (unit.canAct()) {
        const action = this.getBestAction(unit);
        if (action.action === ACTIONS.WAIT || action.score <= 1) break;
        onAction(unit, action);
        if (!unit.canAct()) break;
      }
    }
  }
}