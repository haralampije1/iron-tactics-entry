// Game constants and configuration
export const GRID_SIZE = 8;
export const TILE_SIZE = 64;
export const ANIMATION_SPEED = 150; // ms per tile

export const TEAM = {
  PLAYER: 'player',
  ENEMY: 'enemy'
};

export const UNIT_TYPES = {
  KNIGHT: 'knight',
  ARCHER: 'archer',
  MAGE: 'mage',
  HEALER: 'healer'
};

export const UNIT_STATS = {
  [UNIT_TYPES.KNIGHT]: { hp: 30, move: 3, range: 1, damage: 8, ap: 2, color: '#4a90d9' },
  [UNIT_TYPES.ARCHER]: { hp: 18, move: 4, range: 4, damage: 6, ap: 2, color: '#d9a04a' },
  [UNIT_TYPES.MAGE]: { hp: 14, move: 3, range: 3, damage: 10, ap: 2, color: '#d94a90' },
  [UNIT_TYPES.HEALER]: { hp: 16, move: 3, range: 2, damage: 3, heal: 10, ap: 2, color: '#4ad990' }
};

export const ACTIONS = {
  MOVE: 'move',
  ATTACK: 'attack',
  HEAL: 'heal',
  WAIT: 'wait'
};

export const PHASE = {
  MENU: 'menu',
  PLAYER_TURN: 'playerTurn',
  ENEMY_TURN: 'enemyTurn',
  VICTORY: 'victory',
  DEFEAT: 'defeat'
};

export const CAMPAIGN_MISSIONS = [
  {
    id: 1,
    name: 'First Blood',
    description: 'Eliminate the enemy scouts',
    playerUnits: [
      { type: UNIT_TYPES.KNIGHT, x: 1, y: 3 },
      { type: UNIT_TYPES.ARCHER, x: 1, y: 4 }
    ],
    enemyUnits: [
      { type: UNIT_TYPES.KNIGHT, x: 6, y: 3 },
      { type: UNIT_TYPES.ARCHER, x: 6, y: 4 }
    ]
  },
  {
    id: 2,
    name: 'Flanking Maneuver',
    description: 'Use terrain to your advantage',
    playerUnits: [
      { type: UNIT_TYPES.KNIGHT, x: 0, y: 2 },
      { type: UNIT_TYPES.ARCHER, x: 0, y: 3 },
      { type: UNIT_TYPES.MAGE, x: 0, y: 4 }
    ],
    enemyUnits: [
      { type: UNIT_TYPES.KNIGHT, x: 7, y: 2 },
      { type: UNIT_TYPES.ARCHER, x: 7, y: 3 },
      { type: UNIT_TYPES.HEALER, x: 7, y: 4 }
    ]
  },
  {
    id: 3,
    name: 'Siege Breaker',
    description: 'Break through the enemy line',
    playerUnits: [
      { type: UNIT_TYPES.KNIGHT, x: 1, y: 1 },
      { type: UNIT_TYPES.KNIGHT, x: 1, y: 6 },
      { type: UNIT_TYPES.ARCHER, x: 2, y: 3 },
      { type: UNIT_TYPES.HEALER, x: 2, y: 4 }
    ],
    enemyUnits: [
      { type: UNIT_TYPES.KNIGHT, x: 6, y: 1 },
      { type: UNIT_TYPES.KNIGHT, x: 6, y: 6 },
      { type: UNIT_TYPES.MAGE, x: 5, y: 3 },
      { type: UNIT_TYPES.ARCHER, x: 5, y: 4 }
    ]
  },
  {
    id: 4,
    name: 'Shadow War',
    description: 'Face the enemy commander',
    playerUnits: [
      { type: UNIT_TYPES.KNIGHT, x: 0, y: 2 },
      { type: UNIT_TYPES.ARCHER, x: 0, y: 3 },
      { type: UNIT_TYPES.MAGE, x: 1, y: 2 },
      { type: UNIT_TYPES.HEALER, x: 1, y: 3 }
    ],
    enemyUnits: [
      { type: UNIT_TYPES.KNIGHT, x: 7, y: 2 },
      { type: UNIT_TYPES.ARCHER, x: 7, y: 3 },
      { type: UNIT_TYPES.MAGE, x: 6, y: 2 },
      { type: UNIT_TYPES.HEALER, x: 6, y: 3 }
    ]
  }
];

export const SKIRMISH_MAPS = [
  { name: 'Open Field', playerUnits: 4, enemyUnits: 4 },
  { name: 'Choke Point', playerUnits: 3, enemyUnits: 3 },
  { name: 'Ambush', playerUnits: 4, enemyUnits: 5 }
];

export const COLORS = {
  bg: '#1a1a2e',
  grid: '#2a2a4a',
  highlight: '#4a90d9',
  highlightMove: '#4ad990',
  highlightAttack: '#d94a4a',
  highlightHeal: '#4a90d9',
  playerTeam: '#4a90d9',
  enemyTeam: '#d94a4a',
  uiBg: 'rgba(20,20,35,0.95)',
  uiBorder: '#3a3a5a',
  text: '#e0e0f0',
  textDim: '#8a8a9a',
  hpGood: '#4a8a4a',
  hpMid: '#d9a04a',
  hpLow: '#d94a4a'
};

export const TERRAIN = {
  NONE: 0,
  WALL: 1,
  COVER: 2
};