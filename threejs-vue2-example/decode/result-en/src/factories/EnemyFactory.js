import { ENEMY } from '../config/GameConstants.js';
import NormalEnemy from '../entities/enemies/NormalEnemy.js';
import FastEnemy from '../entities/enemies/FastEnemy.js';
import TankEnemy from '../entities/enemies/TankEnemy.js';
import FlyingEnemy from '../entities/enemies/FlyingEnemy.js';
import BossEnemy from '../entities/enemies/BossEnemy.js';

/**
 * Enemy Factory class - Creates corresponding enemy instances based on enemy type enum
 * Supports instantiation of all 5 enemy types (normal, fast, tank, flying, boss)
 * Provides a unified enemy creation interface
 *
 * Design pattern: Factory Pattern
 *
 * Original code logic or class name before decompilation: `class k`
 */
export default class EnemyFactory {
  /**
   * Constructor
   * @param {THREE.Scene} scene - Three.js scene object
   */
  constructor(scene) {
    this.scene = scene;
  }

  /**
   * Factory method - Creates corresponding enemy instance based on enemy type
   *
   * Supported enemy types:
   * - ENEMY.TYPES.NORMAL: Normal enemy (cube + hexahedron + arm shape)
   * - ENEMY.TYPES.FAST: Fast enemy (cone + three tentacles)
   * - ENEMY.TYPES.TANK: Tank enemy (large cube + turret + side cannons)
   * - ENEMY.TYPES.FLYING: Flying enemy (cylinder body + wings)
   * - ENEMY.TYPES.BOSS: Boss enemy (super large cube + chest core + double ring)
   *
   * If an unknown type is passed, falls back to normal enemy by default
   *
   * Original code logic or class name before decompilation: `create`
   * @param {string} enemyType - Enemy type enum value
   * @param {number} multiplier - HP multiplier, defaults to 1
   * @returns {Enemy} Created enemy instance
   */
  create(enemyType, multiplier = 1) {
    // Create corresponding enemy instance based on enemy type
    switch (enemyType) {
      case ENEMY.TYPES.NORMAL:
        // Normal enemy - basic enemy type
        return new NormalEnemy(this.scene, multiplier);

      case ENEMY.TYPES.FAST:
        // Fast enemy - low HP, high speed
        return new FastEnemy(this.scene, multiplier);

      case ENEMY.TYPES.TANK:
        // Tank enemy - high HP, low speed
        return new TankEnemy(this.scene, multiplier);

      case ENEMY.TYPES.FLYING:
        // Flying enemy - has flying ability
        return new FlyingEnemy(this.scene, multiplier);

      case ENEMY.TYPES.BOSS:
        // Boss enemy - ultra-high HP final boss
        return new BossEnemy(this.scene, multiplier);

      default:
        // Unknown type - fallback to normal enemy with warning
        console.warn(`Unknown enemy type: ${enemyType}`);
        return new NormalEnemy(this.scene, multiplier);
    }
  }
}
