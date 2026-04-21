/**
 * Tower base class
 * Defines core behavior for all towers, including level system, stats application (range, damage, fire rate), 3D mesh building, target finding, aiming logic, upgrade system, special property getters and resource cleanup
 *
 * Original code logic or class name before decompilation: `class C` (webcrack.js:1650-1786)
 */

import * as THREE from 'three';
import { TOWER_STATS, GRID } from '../../config/GameConstants.js';

export class Tower {
  /**
   * Create tower instance
   * @param {THREE.Scene} scene - Three.js scene object
   * @param {string} type - Tower type (arrow, cannon, ice, lightning, sniper)
   * @param {number} gridCol - Grid column index
   * @param {number} gridRow - Grid row index
   */
  constructor(scene, type, gridCol, gridRow) {
    /** Three.js scene object reference */
    this.scene = scene;

    /** Tower type */
    this.type = type;

    /** Grid column index */
    this.gridCol = gridCol;

    /** Grid row index */
    this.gridRow = gridRow;

    /** Tower level (0-2) */
    this.level = 0;

    /** Tower 3D mesh object */
    this.mesh = null;

    /** Fire timer (seconds) */
    this.fireTimer = 0;

    /** Current target enemy */
    this.target = null;

    /** Attack range */
    this.range = 0;

    /** Damage value */
    this.damage = 0;

    /** Fire rate (seconds/shot) */
    this.fireRate = 0;

    // Apply tower stats
    this._applyStats();

    // Build 3D mesh
    this._buildMesh();
  }

  /**
   * Apply tower stats
   * Read stat values from config based on tower type and level
   * @private
   */
  _applyStats() {
    const stats = TOWER_STATS[this.type];
    this.range = stats.range[this.level];
    this.damage = stats.damage[this.level];
    this.fireRate = stats.fireRate[this.level];
  }

  /**
   * Build 3D mesh
   * Default implementation: creates an octagonal cylinder as the tower body
   * Subclasses can override this method to create custom appearance
   * @private
   */
  _buildMesh() {
    // Get world coordinate position
    const worldPos = this._getWorldPos();

    // Create octagonal cylinder geometry
    const geometry = new THREE.CylinderGeometry(0.5, 0.7, 1.5, 8);

    // Create material (gray)
    const material = new THREE.MeshPhongMaterial({
      color: 0x888888
    });

    // Create mesh
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.copy(worldPos);
    this.mesh.position.y = 0.75;
    this.mesh.castShadow = true;

    // Add to scene
    this.scene.add(this.mesh);
  }

  /**
   * Get tower world coordinate position
   * @returns {THREE.Vector3} World coordinates
   * @private
   */
  _getWorldPos() {
    return new THREE.Vector3(
      this.gridCol * GRID.CELL_SIZE + GRID.CELL_SIZE / 2,
      0,
      this.gridRow * GRID.CELL_SIZE + GRID.CELL_SIZE / 2
    );
  }

  /**
   * Upgrade tower
   * @returns {boolean} Whether upgrade was successful
   */
  upgrade() {
    // Check if already at max level
    if (this.level >= 2) {
      return false;
    }

    // Upgrade
    this.level++;

    // Reapply stats
    this._applyStats();

    // Update visual effects
    this._updateVisual();

    return true;
  }

  /**
   * Update tower visual effects
   * Default implementation: update mesh material color
   * Subclasses can override this method for more complex visual effects
   * @private
   */
  _updateVisual() {
    const stats = TOWER_STATS[this.type];
    if (this.mesh && this.mesh.material) {
      this.mesh.material.color.setHex(stats.color[this.level]);
    }
  }

  /**
   * Update tower state
   * @param {number} deltaTime - Time delta (seconds)
   * @param {Array} enemies - Enemy array
   * @returns {Object|null} Returns projectile object if fired, otherwise returns null
   */
  update(deltaTime, enemies) {
    // Accumulate fire timer
    this.fireTimer += deltaTime;

    // Find target
    this.target = this._findTarget(enemies);

    // Aim at target
    if (this.target) {
      this._lookAtTarget(this.target);
    }

    // Attempt to fire
    if (this.target && this.fireTimer >= this.fireRate) {
      // Reset timer
      this.fireTimer = 0;

      // Fire
      const projectile = this._fire(this.target);

      // Set the tower that fired the projectile
      if (projectile) {
        projectile.tower = this;
      }

      return projectile;
    }

    return null;
  }

  /**
   * Find target enemy
   * Prioritize the enemy furthest from the start (within range)
   * @param {Array} enemies - Enemy array
   * @returns {Object|null} Target enemy, or null if none found
   * @private
   */
  _findTarget(enemies) {
    let target = null;
    let maxDistance = -1;

    for (const enemy of enemies) {
      // Skip dead enemies or enemies that reached the end
      if (enemy.isDead || enemy.reachedEnd) {
        continue;
      }

      // Calculate distance
      const distance = this.mesh.position.distanceTo(enemy.mesh.position);

      // Check if in range and further along the path
      if (distance <= this.range && enemy.distanceTraveled > maxDistance) {
        maxDistance = enemy.distanceTraveled;
        target = enemy;
      }
    }

    return target;
  }

  /**
   * Aim at target enemy
   * @param {Object} target - Target enemy
   * @private
   */
  _lookAtTarget(target) {
    // Get tower position
    const towerPos = this.mesh.position.clone();

    // Get target position
    const targetPos = target.mesh.position.clone();

    // Set Y coordinate the same (only rotate horizontally)
    targetPos.y = towerPos.y;

    // Aim
    this.mesh.lookAt(targetPos);
  }

  /**
   * Fire (virtual method, subclasses must implement)
   * @param {Object} target - Target enemy
   * @returns {Object|null} Projectile object, base class returns null
   * @protected
   */
  _fire(target) {
    // Base class does not implement fire logic, implemented by subclasses
    return null;
  }

  /**
   * Get splash radius
   * @returns {number} Splash radius, returns 0 if none
   */
  getSplashRadius() {
    const stats = TOWER_STATS[this.type];
    if (stats.splashRadius) {
      return stats.splashRadius[this.level];
    } else {
      return 0;
    }
  }

  /**
   * Get slow factor
   * @returns {number} Slow factor (0-1), returns 1 if none (no slow)
   */
  getSlowFactor() {
    const stats = TOWER_STATS[this.type];
    if (stats.slowFactor) {
      return stats.slowFactor[this.level];
    } else {
      return 1;
    }
  }

  /**
   * Get slow duration
   * @returns {number} Slow duration (seconds), returns 0 if none
   */
  getSlowDuration() {
    const stats = TOWER_STATS[this.type];
    if (stats.slowDuration) {
      return stats.slowDuration[this.level];
    } else {
      return 0;
    }
  }

  /**
   * Get chain count
   * @returns {number} Chain count, returns 0 if none
   */
  getChainCount() {
    const stats = TOWER_STATS[this.type];
    if (stats.chainCount) {
      return stats.chainCount[this.level];
    } else {
      return 0;
    }
  }

  /**
   * Destroy tower, release resources
   */
  destroy() {
    if (this.mesh) {
      // Remove from scene
      this.scene.remove(this.mesh);

      // Traverse and dispose all child objects' geometry and material
      if (this.mesh.traverse) {
        this.mesh.traverse((child) => {
          if (child.geometry) {
            child.geometry.dispose();
          }
          if (child.material) {
            child.material.dispose();
          }
        });
      } else {
        // Directly dispose geometry and material
        this.mesh.geometry.dispose();
        this.mesh.material.dispose();
      }
    }
  }
}
