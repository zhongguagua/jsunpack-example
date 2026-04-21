import { TOWER } from '../config/GameConstants.js';
import ArrowTower from '../entities/towers/ArrowTower.js';
import CannonTower from '../entities/towers/CannonTower.js';
import IceTower from '../entities/towers/IceTower.js';
import LightningTower from '../entities/towers/LightningTower.js';
import SniperTower from '../entities/towers/SniperTower.js';

/**
 * Tower Factory class
 *
 * Features:
 * - Creates corresponding tower instances based on tower type string
 * - Supports instantiation of all 5 tower types
 * - Provides a unified tower creation interface
 * - Falls back to arrow tower with warning for unknown types
 *
 * Design pattern:
 * - Factory Pattern
 * - Encapsulates object creation logic
 * - Decouples tower usage from implementation
 *
 * Supported tower types:
 * - ARROW: Arrow Tower (high fire rate, single target damage)
 * - CANNON: Cannon Tower (low fire rate, splash damage)
 * - ICE: Ice Tower (slow effect, single target damage)
 * - LIGHTNING: Lightning Tower (chain splash damage)
 * - SNIPER: Sniper Tower (ultra long range, high single target damage)
 *
 * Original code logic or class name before decompilation: `class N`
 */
export default class TowerFactory {
  /**
   * Constructor
   * @param {THREE.Scene} scene - Three.js scene object
   */
  constructor(scene) {
    this.scene = scene;
  }

  /**
   * Create tower instance
   * @param {string} towerType - Tower type string (from TOWER.TYPES)
   * @param {THREE.Vector3} gridPos - Grid position
   * @param {number} level - Tower level (0-2)
   * @returns {Tower} Created tower instance
   *
   * Original code logic or class name before decompilation: `create(e, t, s)`
   */
  create(towerType, gridPos, level) {
    // Create corresponding tower instance based on tower type
    switch (towerType) {
      case TOWER.TYPES.ARROW:
        // Arrow Tower - high fire rate, single target damage tower
        return new ArrowTower(this.scene, gridPos, level);

      case TOWER.TYPES.CANNON:
        // Cannon Tower - low fire rate, splash damage tower
        return new CannonTower(this.scene, gridPos, level);

      case TOWER.TYPES.ICE:
        // Ice Tower - slow effect, single target damage tower
        return new IceTower(this.scene, gridPos, level);

      case TOWER.TYPES.LIGHTNING:
        // Lightning Tower - chain splash damage tower
        return new LightningTower(this.scene, gridPos, level);

      case TOWER.TYPES.SNIPER:
        // Sniper Tower - ultra long range, high single target damage tower
        return new SniperTower(this.scene, gridPos, level);

      default:
        // Unknown type - output warning and fall back to arrow tower
        console.warn(`Unknown tower type: ${towerType}`);
        return new ArrowTower(this.scene, gridPos, level);
    }
  }
}
