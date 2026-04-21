/**
 * Lightning Tower Projectile class
 * Extends projectile base class, implements lightning tower's special projectile effect
 * Lightning projectile uses transparent material and hits target instantly (no flight time required)
 *
 * Original code logic or class name before decompilation: `class o extends i.A` (module 1787)
 */

import Projectile from './Projectile.js';
import * as THREE from 'three';

export default class LightningProjectile extends Projectile {
  /**
   * Create a lightning projectile instance
   * @param {THREE.Scene} scene - Three.js scene object
   * @param {THREE.Vector3} position - Projectile initial position
   * @param {Object} target - Target enemy object
   * @param {number} damage - Damage value
   * @param {Object} tower - Tower object that fired this projectile
   */
  constructor(scene, position, target, damage, tower) {
    // Call parent constructor, type fixed to "lightning"
    super(scene, position, target, damage, 0, "lightning", tower);
  }

  /**
   * Override parent method, build lightning projectile's special mesh
   * Uses thinner cylinder and fully transparent material
   * @protected
   */
  _buildMesh() {
    // Create thin cylinder geometry (radius 0.05, height 4, radial segments 4)
    const geometry = new THREE.CylinderGeometry(0.05, 4, 4);

    // Create cyan transparent material
    const material = new THREE.MeshStandardMaterial({
      color: 16777028, // Cyan (decimal RGB)
      transparent: true, // Enable transparency
      opacity: 0 // Fully transparent (lightning effect rendered through other means)
    });

    // Create mesh object
    this.mesh = new THREE.Mesh(geometry, material);

    // Set mesh position
    this.mesh.position.copy(this.position);

    // Add mesh to scene
    this.scene.add(this.mesh);
  }

  /**
   * Override parent method, lightning projectile hits target instantly
   * No need to calculate movement distance, directly returns true to indicate hit
   * @returns {boolean} Always returns true, indicating instant hit
   */
  update() {
    // Lightning hits instantly, no movement needed
    return true;
  }
}
