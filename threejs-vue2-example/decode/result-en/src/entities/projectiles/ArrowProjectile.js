/**
 * Arrow Tower Projectile
 * Extends projectile base class, uses arrow appearance (cylinder shaft + cone arrowhead), has target-following capability, color is golden-yellow series
 *
 * Original code logic or class name before decompilation: `class A extends R.A` (webcrack.js:1787-1820)
 */

import * as THREE from 'three';
import Projectile from './Projectile.js';

export default class ArrowProjectile extends Projectile {
  /**
   * Create arrow tower projectile
   * @param {THREE.Scene} scene - Three.js scene object
   * @param {THREE.Vector3} position - Initial position
   * @param {Object} target - Target enemy
   * @param {number} damage - Damage value
   * @param {number} speed - Flight speed
   */
  constructor(scene, position, target, damage, speed) {
    // Call parent constructor, projectile type is "arrow"
    super(scene, position, target, damage, speed, 'arrow');
  }

  /**
   * Build 3D mesh
   * Create arrow appearance: cylinder shaft + cone arrowhead
   * @private
   */
  _buildMesh() {
    // Create group container
    const group = new THREE.Group();

    // ===== Create shaft (cylinder) =====
    const shaftGeometry = new THREE.CylinderGeometry(0.03, 0.03, 0.6, 4);
    // Rotate cylinder to align along Z axis
    shaftGeometry.rotateX(Math.PI / 2);

    const shaftMaterial = new THREE.MeshStandardMaterial({
      color: 0xCCAA66  // Golden yellow
    });

    const shaft = new THREE.Mesh(shaftGeometry, shaftMaterial);
    group.add(shaft);

    // ===== Create arrowhead (cone) =====
    const headGeometry = new THREE.ConeGeometry(0.06, 0.15, 4);
    // Rotate cone to align along Z axis
    headGeometry.rotateX(Math.PI / 2);

    const headMaterial = new THREE.MeshStandardMaterial({
      color: 0xCCCCCC  // Light gray
    });

    const head = new THREE.Mesh(headGeometry, headMaterial);
    // Arrowhead at front end of shaft
    head.position.z = -0.35;
    group.add(head);

    // Set group position
    group.position.copy(this.position);

    // Save mesh reference
    this.mesh = group;

    // Add to scene
    this.scene.add(this.mesh);
  }

  /**
   * Update projectile state
   * @param {number} deltaTime - Time delta (seconds)
   * @returns {boolean} Returns true if projectile hit target
   */
  update(deltaTime) {
    // Call parent update method
    const hit = super.update(deltaTime);

    // Face target
    if (this.mesh && this.target && !this.target.isDead) {
      this.mesh.lookAt(this.target.mesh.position);
    }

    return hit;
  }
}
