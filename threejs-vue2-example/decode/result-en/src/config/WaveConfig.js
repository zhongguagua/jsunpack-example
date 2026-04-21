/**
 * Wave Configuration Data Module
 * Define all 20 wave enemy configurations, including enemy type, count, spawn interval, and wave completion bonus
 * Supports 5 enemy types: NORMAL, FAST, TANK, FLYING, BOSS
 *
 * Original code logic or class name before decompilation: `const y = [...]` (webcrack.js:1329-1565)
 */

import { ENEMY } from './GameConstants.js';

// Destructure 5 enemy types from ENEMY_TYPES for use in configuration
const {
  /** Normal enemy */
  NORMAL,
  /** Fast enemy */
  FAST,
  /** Tank enemy (high HP) */
  TANK,
  /** Flying enemy */
  FLYING,
  /** BOSS enemy */
  BOSS
} = ENEMY.TYPES;

/**
 * Wave configuration array
 * Define all game waves, each wave contains:
 * - enemies: Enemy spawn configuration array, each element contains type (enemy type), count (number), interval (spawn interval in seconds)
 * - bonus: Wave completion bonus gold
 *
 * @type {Array<{enemies: Array<{type: string, count: number, interval: number}>, bonus: number}>}
 */
export const WAVES = [
  // ===== Wave 1-5: Beginner phase =====
  {
    // Wave 1: 5 normal enemies, 1.5s interval
    enemies: [
      { type: NORMAL, count: 5, interval: 1.5 }
    ],
    bonus: 15
  },
  {
    // Wave 2: 8 normal enemies, 1.2s interval
    enemies: [
      { type: NORMAL, count: 8, interval: 1.2 }
    ],
    bonus: 20
  },
  {
    // Wave 3: Mixed wave - 6 normal + 3 fast enemies
    enemies: [
      { type: NORMAL, count: 6, interval: 1.2 },
      { type: FAST, count: 3, interval: 0.8 }
    ],
    bonus: 20
  },
  {
    // Wave 4: 8 fast enemies, 0.6s interval
    enemies: [
      { type: FAST, count: 8, interval: 0.6 }
    ],
    bonus: 25
  },
  {
    // Wave 5: First appearance of tanks - 8 normal + 2 tanks
    enemies: [
      { type: NORMAL, count: 8, interval: 1 },
      { type: TANK, count: 2, interval: 3 }
    ],
    bonus: 25
  },

  // ===== Wave 6-10: Intermediate phase =====
  {
    // Wave 6: Fast + tank mixed
    enemies: [
      { type: FAST, count: 6, interval: 0.7 },
      { type: TANK, count: 3, interval: 2.5 }
    ],
    bonus: 30
  },
  {
    // Wave 7: First appearance of flying enemies - 10 normal + 4 flying
    enemies: [
      { type: NORMAL, count: 10, interval: 0.8 },
      { type: FLYING, count: 4, interval: 1 }
    ],
    bonus: 30
  },
  {
    // Wave 8: Fast + flying mixed
    enemies: [
      { type: FAST, count: 10, interval: 0.5 },
      { type: FLYING, count: 5, interval: 0.8 }
    ],
    bonus: 35
  },
  {
    // Wave 9: Tank main force + normal support
    enemies: [
      { type: TANK, count: 5, interval: 2 },
      { type: NORMAL, count: 10, interval: 0.6 }
    ],
    bonus: 35
  },
  {
    // Wave 10: First boss fight - normal + tank + BOSS
    enemies: [
      { type: NORMAL, count: 8, interval: 0.8 },
      { type: TANK, count: 3, interval: 2 },
      { type: BOSS, count: 1, interval: 0 }
    ],
    bonus: 50
  },

  // ===== Wave 11-15: Hard phase =====
  {
    // Wave 11: Fast + flying army
    enemies: [
      { type: FAST, count: 15, interval: 0.4 },
      { type: FLYING, count: 8, interval: 0.6 }
    ],
    bonus: 40
  },
  {
    // Wave 12: Tank + fast mixed
    enemies: [
      { type: TANK, count: 6, interval: 1.5 },
      { type: FAST, count: 10, interval: 0.5 }
    ],
    bonus: 40
  },
  {
    // Wave 13: Three enemy types mixed
    enemies: [
      { type: NORMAL, count: 15, interval: 0.5 },
      { type: FLYING, count: 8, interval: 0.5 },
      { type: TANK, count: 3, interval: 2 }
    ],
    bonus: 45
  },
  {
    // Wave 14: Fast + tank reinforced
    enemies: [
      { type: FAST, count: 20, interval: 0.3 },
      { type: TANK, count: 5, interval: 1.5 }
    ],
    bonus: 45
  },
  {
    // Wave 15: Double boss fight
    enemies: [
      { type: TANK, count: 5, interval: 1.5 },
      { type: FLYING, count: 8, interval: 0.6 },
      { type: BOSS, count: 2, interval: 5 }
    ],
    bonus: 60
  },

  // ===== Wave 16-20: Ultimate challenge =====
  {
    // Wave 16: Normal army
    enemies: [
      { type: NORMAL, count: 20, interval: 0.3 },
      { type: FAST, count: 15, interval: 0.3 }
    ],
    bonus: 50
  },
  {
    // Wave 17: Tank + flying mixed
    enemies: [
      { type: TANK, count: 8, interval: 1.2 },
      { type: FLYING, count: 12, interval: 0.4 }
    ],
    bonus: 55
  },
  {
    // Wave 18: Three enemy types high density
    enemies: [
      { type: FAST, count: 20, interval: 0.25 },
      { type: TANK, count: 6, interval: 1 },
      { type: FLYING, count: 10, interval: 0.4 }
    ],
    bonus: 55
  },
  {
    // Wave 19: Triple boss fight
    enemies: [
      { type: TANK, count: 10, interval: 1 },
      { type: BOSS, count: 3, interval: 4 }
    ],
    bonus: 60
  },
  {
    // Wave 20: Final battle - All enemy types mixed
    enemies: [
      { type: NORMAL, count: 15, interval: 0.3 },
      { type: FAST, count: 15, interval: 0.25 },
      { type: TANK, count: 8, interval: 1 },
      { type: FLYING, count: 10, interval: 0.4 },
      { type: BOSS, count: 3, interval: 5 }
    ],
    bonus: 100
  }
];
