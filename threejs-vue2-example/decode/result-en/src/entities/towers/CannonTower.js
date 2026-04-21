/**
 * Cannon Tower
 * Area splash damage tower with low fire rate but high damage and splash effect, octagonal base + rotatable turret body + barrel, turret can rotate independently to aim, changes turret color and glow effect on upgrade
 *
 * Original code logic or class name before decompilation: `class I extends C` (webcrack.js:1906-2009)
 */

import * as THREE from 'three';
import { Tower } from './Tower.js';
import { TOWER, TOWER_STATS, GRID } from '../../config/GameConstants.js';
import CannonProjectile from '../../projectiles/CannonProjectile.js';

export default class CannonTower extends Tower {
  /**
   * Create cannon tower instance
   * @param {THREE.Scene} scene - Three.js scene object
   * @param {number} gridCol - Grid column index
   * @param {number} gridRow - Grid row index
   */
  constructor(scene, gridCol, gridRow) {
    // Call parent constructor, tower type is CANNON
    super(scene, TOWER.TYPES.CANNON, gridCol, gridRow);
  }

  /**
   * Build 3D mesh
   * Create cannon tower appearance: octagonal base + rotatable turret body + barrel
   * @private
   */
  _buildMesh() {
    // Create main group container
    const mainGroup = new THREE.Group();

    // Get world coordinate position
    const worldPos = this._getWorldPos();

    // Get cannon tower config
    const stats = TOWER_STATS[TOWER.TYPES.CANNON];

    // ===== Create base (octagonal cylinder) =====
    const baseGeometry = new THREE.CylinderGeometry(0.7, 0.9, 0.3, 8);
    const baseMaterial = new THREE.MeshStandardMaterial({
      color: 0x555555,  // Dark gray
      roughness: 0.7,
      metalness: 0.15
    });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = 0.15;
    base.castShadow = true;
    mainGroup.add(base);

    // ===== Create glow ring (base decoration) =====
    const glowRingGeometry = new THREE.TorusGeometry(0.82, 0.04, 8, 32);
    const glowRingMaterial = new THREE.MeshStandardMaterial({
      color: 0xFF6666,  // Light red
      transparent: true,
      opacity: 0.6
    });
    const glowRing = new THREE.Mesh(glowRingGeometry, glowRingMaterial);
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.y = 0.32;
    mainGroup.add(glowRing);

    // Save glow ring reference
    this.glowRing = glowRing;

    // ===== Create turret group (rotatable part) =====
    const turretGroup = new THREE.Group();
    turretGroup.position.y = 0.5;

    // ----- Turret body (cylinder) -----
    const bodyGeometry = new THREE.CylinderGeometry(0.45, 8, 6);
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: stats.color[0],       // Use level 0 color
      emissive: stats.emissive[0], // Use level 0 emissive color
      roughness: 0.4,
      metalness: 0.4,
      flatShading: true
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.castShadow = true;
    // Mark as turret body (for subsequent visual update)
    body.userData.isBody = true;
    turretGroup.add(body);

    // ----- Barrel (long cylinder) -----
    const barrelGeometry = new THREE.CylinderGeometry(0.12, 0.15, 0.8, 8);
    barrelGeometry.rotateX(Math.PI / 2);
    const barrelMaterial = new THREE.MeshStandardMaterial({
      color: 0x333333,  // Dark gray
      roughness: 0.3,
      metalness: 0.8
    });
    const barrel = new THREE.Mesh(barrelGeometry, barrelMaterial);
    barrel.position.z = -0.5;
    barrel.castShadow = true;
    turretGroup.add(barrel);

    // ----- Muzzle ring (torus) -----
    const muzzleGeometry = new THREE.TorusGeometry(0.14, 0.03, 6, 12);
    muzzleGeometry.rotateX(Math.PI / 2);
    const muzzleMaterial = new THREE.MeshStandardMaterial({
      color: 0x333333,  // Dark gray
      roughness: 0.3,
      metalness: 0.8
    });
    const muzzle = new THREE.Mesh(muzzleGeometry, muzzleMaterial);
    muzzle.position.z = -0.9;
    muzzle.castShadow = true;
    turretGroup.add(muzzle);

    // Add turret group to main group
    mainGroup.add(turretGroup);

    // Save turret group reference (for aiming)
    this.turretGroup = turretGroup;

    // Set main group position
    mainGroup.position.copy(worldPos);

    // Save mesh reference
    this.mesh = mainGroup;

    // Add to scene
    this.scene.add(this.mesh);
  }

  /**
   * Aim at target enemy
   * Only rotate turret part, do not rotate base
   * @param {Object} target - Target enemy
   * @private
   */
  _lookAtTarget(target) {
    if (this.turretGroup) {
      // Get target position
      const targetPos = target.mesh.position.clone();

      // Set Y coordinate to turret group height (only rotate horizontally)
      targetPos.y = this.turretGroup.parent.position.y + 0.5;

      // Turret aims at target
      this.turretGroup.lookAt(targetPos);
    }
  }

  /**
   * Fire
   * Create cannon tower projectile and shoot at target
   * @param {Object} target - Target enemy
   * @returns {CannonProjectile} Cannon tower projectile object
   * @private
   */
  _fire(target) {
    // Calculate projectile spawn position (top of tower)
    const spawnPos = this.mesh.position.clone();
    spawnPos.y += 1;

    // Create cannon tower projectile
    return new CannonProjectile(
      this.scene,
      spawnPos,
      target,
      this.damage,
      TOWER_STATS[TOWER.TYPES.CANNON].projectileSpeed
    );
  }

  /**
   * Update visual effects
   * On upgrade, update turret body color and glow effect
   * @private
   */
  _updateVisual() {
    const stats = TOWER_STATS[TOWER.TYPES.CANNON];
    const newColor = stats.color[this.level];
    const newEmissive = stats.emissive[this.level];

    // Traverse all child objects of turret group
    if (this.turretGroup) {
      this.turretGroup.traverse((child) => {
        // Update color
        if (child.isMesh && child.material && child.material.color) {
          const currentColor = child.material.color.getHex();

          // Check if it's turret body color (using level 0/1/2 colors)
          if (currentColor === stats.color[0] ||
              currentColor === stats.color[1] ||
              currentColor === stats.color[2]) {
            // Update color
            child.material.color.setHex(newColor);
          }
        }

        // Update emissive color (only update turret body)
        if (child.isMesh && child.userData.isBody && child.material && child.material.emissive) {
          const currentEmissive = child.material.emissive.getHex();

          // Check if it's turret body emissive color (using level 0/1/2 emissive colors)
          if (currentEmissive === stats.emissive[0] ||
              currentEmissive === stats.emissive[1] ||
              currentEmissive === stats.emissive[2]) {
            // Update emissive color
            child.material.emissive.setHex(newEmissive);
          }
        }
      });
    }
  }
}
