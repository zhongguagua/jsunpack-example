/**
 * Projectile base class
 * Defines core behavior for all projectiles, including lifetime management, target tracking, movement update, collision detection and resource cleanup
 *
 * Original code logic or class name before decompilation: `class n` (module 206)
 */

import * as THREE from 'three';

export default class Projectile {
  /**
   * Create a projectile instance
   * @param {THREE.Scene} scene - Three.js scene object
   * @param {THREE.Vector3} position - Projectile initial position
   * @param {Object} target - Target enemy object, must include mesh.position, isDead, reachedEnd properties
   * @param {number} damage - Damage value dealt by projectile
   * @param {number} speed - Projectile flight speed (units/second)
   * @param {string} type - Projectile type (e.g. "arrow", "cannon", "ice", "lightning", "sniper")
   * @param {Object} tower - Tower object that fired this projectile
   */
  constructor(scene, position, target, damage, speed, type, tower) {
    /** @type {THREE.Scene} Three.js scene object reference */
    this.scene = scene;

    /** @type {THREE.Vector3} Projectile current position (cloned from initial position) */
    this.position = position.clone();

    /** @type {Object} Target enemy object */
    this.target = target;

    /** @type {number} Damage value */
    this.damage = damage;

    /** @type {number} Flight speed */
    this.speed = speed;

    /** @type {string} Projectile type identifier */
    this.type = type;

    /** @type {Object} Tower object that fired this projectile */
    this.tower = tower;

    /** @type {THREE.Mesh|null} Projectile 3D mesh object */
    this.mesh = null;

    /** @type {boolean} Whether projectile has expired (should be destroyed) */
    this.expired = false;

    /** @type {number} Maximum lifetime (seconds), projectile auto-destroys after this time */
    this.maxLifetime = 5;

    /** @type {number} Current alive time (seconds) */
    this.lifetime = 0;

    // Build projectile 3D model
    this._buildMesh();
  }

  /**
   * Build projectile 3D mesh model
   * Subclasses can override this method to create different projectile appearances
   * @protected
   */
  _buildMesh() {
    // Create cylinder geometry (radius 0.1, height 6, radial segments 4)
    const geometry = new THREE.CylinderGeometry(0.1, 6, 4);

    // Create white standard material
    const material = new THREE.MeshStandardMaterial({
      color: 16777215 // White (decimal RGB)
    });

    // Create mesh object
    this.mesh = new THREE.Mesh(geometry, material);

    // Set mesh position
    this.mesh.position.copy(this.position);

    // Add mesh to scene
    this.scene.add(this.mesh);
  }

  /**
   * Update projectile state each frame
   * @param {number} deltaTime - Time delta since last frame (seconds)
   * @returns {boolean} Returns true if projectile hit target, false otherwise
   */
  update(deltaTime) {
    // Update alive time
    this.lifetime += deltaTime;

    // Check if exceeded maximum lifetime
    if (this.lifetime > this.maxLifetime) {
      this.expired = true;
      return false;
    }

    // Check if target is still valid (target dead or reached end means invalid)
    if (!this.target || this.target.isDead || this.target.reachedEnd) {
      this.expired = true;
      return false;
    }

    // Calculate direction vector from current position to target position
    const targetPosition = this.target.mesh.position.clone();
    const direction = targetPosition.sub(this.position).normalize();

    // Calculate movement distance this frame
    const distance = this.speed * deltaTime;

    // Update projectile position
    this.position.add(direction.multiplyScalar(distance));

    // Sync mesh position
    this.mesh.position.copy(this.position);

    // Calculate distance to target
    const distanceToTarget = this.position.distanceTo(this.target.mesh.position);

    // If distance is less than 0.5, consider target hit
    return distanceToTarget < 0.5;
  }

  /**
   * Destroy projectile and cleanup all resources
   * Including removing mesh from scene, disposing geometry and material to avoid memory leaks
   */
  destroy() {
    if (this.mesh) {
      // Remove mesh from scene
      this.scene.remove(this.mesh);

      // Traverse mesh and all child objects, dispose geometry and material
      if (this.mesh.traverse) {
        this.mesh.traverse((object) => {
          if (object.geometry) {
            object.geometry.dispose();
          }
          if (object.material) {
            object.material.dispose();
          }
        });
      } else {
        // If no traverse method (older Three.js), dispose directly
        if (this.mesh.geometry) {
          this.mesh.geometry.dispose();
        }
        if (this.mesh.material) {
          this.mesh.material.dispose();
        }
      }
    }
  }
}
