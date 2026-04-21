/**
 * Arrow Tower
 * Single-target physical damage tower with high fire rate and medium range, octagonal base + four decorative pillars + rectangular turret, changes glow color and material properties on upgrade
 *
 * Original code logic or class name before decompilation: `class M extends C` (webcrack.js:1821-1890)
 */

import * as THREE from 'three';
import { Tower } from './Tower.js';
import { TOWER, TOWER_STATS, GRID } from '../../config/GameConstants.js';
import ArrowProjectile from '../../projectiles/ArrowProjectile.js';

export default class ArrowTower extends Tower {
  /**
   * Create arrow tower instance
   * @param {THREE.Scene} scene - Three.js scene object
   * @param {number} gridCol - Grid column index
   * @param {number} gridRow - Grid row index
   */
  constructor(scene, gridCol, gridRow) {
    // Call parent constructor, tower type is ARROW
    super(scene, TOWER.TYPES.ARROW, gridCol, gridRow);
  }

  /**
   * Build 3D mesh
   * Create arrow tower appearance: octagonal base + four decorative pillars + rectangular turret
   * @private
   */
  _buildMesh() {
    // Create group container
    const group = new THREE.Group();

    // Get world coordinate position
    const worldPos = this._getWorldPos();

    // Get arrow tower config
    const stats = TOWER_STATS[TOWER.TYPES.ARROW];

    // ===== Create base (octagonal cylinder) =====
    const baseGeometry = new THREE.CylinderGeometry(0.6, 0.8, 0.4, 8);
    const baseMaterial = new THREE.MeshStandardMaterial({
      color: 0x8B8B8D,  // Gray
      roughness: 0.7,
      metalness: 0.15
    });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = 0.2;
    base.castShadow = true;
    group.add(base);

    // ===== Create turret body (box) =====
    const bodyGeometry = new THREE.CylinderGeometry(0.35, 0.5, 1.2, 8);
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: stats.color[0],       // Use level 0 color
      emissive: stats.emissive[0], // Use level 0 emissive color
      roughness: 0.5,
      metalness: 0.3
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 1;
    body.castShadow = true;
    group.add(body);

    // ===== Create four decorative pillars (distributed around the turret) =====
    for (let i = 0; i < 4; i++) {
      const pillarGeometry = new THREE.BoxGeometry(0.2, 0.3, 0.2);
      const pillar = new THREE.Mesh(pillarGeometry, bodyMaterial);

      // Calculate pillar position (evenly distributed around)
      const angle = (i / 4) * Math.PI * 2;
      pillar.position.set(
        Math.cos(angle) * 0.35,
        1.7,
        Math.sin(angle) * 0.35
      );
      pillar.castShadow = true;
      group.add(pillar);
    }

    // ===== Create glow ring (decoration) =====
    const ringGeometry = new THREE.TorusGeometry(0.7, 0.05, 8, 32);
    const ringMaterial = new THREE.MeshStandardMaterial({
      color: 0xFF66CC,  // Pink
      transparent: true,
      opacity: 0.6
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.05;
    group.add(ring);

    // Set group position
    group.position.copy(worldPos);

    // Save mesh reference
    this.mesh = group;

    // Add to scene
    this.scene.add(this.mesh);
  }

  /**
   * Fire
   * Create arrow tower projectile and shoot at target
   * @param {Object} target - Target enemy
   * @returns {ArrowProjectile} Arrow tower projectile object
   * @private
   */
  _fire(target) {
    // Calculate projectile spawn position (top of tower)
    const spawnPos = this.mesh.position.clone();
    spawnPos.y += 1.5;

    // Create arrow tower projectile
    return new ArrowProjectile(
      this.scene,
      spawnPos,
      target,
      this.damage,
      TOWER_STATS[TOWER.TYPES.ARROW].projectileSpeed
    );
  }

  /**
   * Update visual effects
   * On upgrade, update turret and decorative pillar color and glow effect
   * @private
   */
  _updateVisual() {
    const stats = TOWER_STATS[TOWER.TYPES.ARROW];
    const newColor = stats.color[this.level];
    const newEmissive = stats.emissive[this.level];

    // Traverse all child objects of the mesh
    this.mesh.traverse((child) => {
      if (child.isMesh && child.material && child.material.color) {
        const currentColor = child.material.color.getHex();

        // Check if it's turret body or decorative pillar color (using level 0/1/2 colors)
        if (currentColor === stats.color[0] ||
            currentColor === stats.color[1] ||
            currentColor === stats.color[2]) {
          // Update color
          child.material.color.setHex(newColor);
          // Update emissive color
          child.material.emissive.setHex(newEmissive);
        }
      }
    });
  }
}
