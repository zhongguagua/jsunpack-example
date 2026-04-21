/**
 * Cannon Tower Projectile
 * Extends projectile base class, uses dark gray cylinder appearance, has physical collision and splash damage capability
 *
 * Original code logic or class name before decompilation: `class L extends R.A` (webcrack.js:1891-1905)
 */

import * as THREE from 'three';
import Projectile from './Projectile.js';

export default class CannonProjectile extends Projectile {
  /**
   * Create cannon tower projectile
   * @param {THREE.Scene} scene - Three.js scene object
   * @param {THREE.Vector3} position - Initial position
   * @param {Object} target - Target enemy
   * @param {number} damage - Damage value
   * @param {number} speed - Flight speed
   */
  constructor(scene, position, target, damage, speed) {
    // Call parent constructor, projectile type is "cannon"
    super(scene, position, target, damage, speed, 'cannon');
  }

  /**
   * Build 3D mesh
   * Create dark gray cylinder as cannonball
   * @private
   */
  _buildMesh() {
    // Create cylinder geometry (cannonball appearance)
    const geometry = new THREE.CylinderGeometry(0.15, 8, 6);

    // Create material (dark gray, specular)
    const material = new THREE.MeshPhongMaterial({
      color: 0x333333,  // Dark gray
      shininess: 50
    });

    // Create mesh
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.copy(this.position);

    // Add to scene
    this.scene.add(this.mesh);
  }
}
