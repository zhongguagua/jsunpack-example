import Projectile from './Projectile.js';

/**
 * Ice Tower Projectile class
 *
 * Features:
 * - Extends projectile base class
 * - Uses transparent blue cone appearance
 * - Has self-rotation animation effect (X axis and Z axis rotating simultaneously)
 * - Can apply slow effect on hit (provided by tower's getSlowFactor() and getSlowDuration())
 *
 * Original code logic or class name before decompilation: `class O extends R.A`
 */
export default class IceProjectile extends Projectile {
  /**
   * Constructor
   * @param {THREE.Scene} scene - Three.js scene object
   * @param {THREE.Vector3} position - Launch position
   * @param {Enemy} target - Target enemy object
   * @param {number} damage - Damage value
   * @param {number} speed - Projectile speed
   */
  constructor(scene, position, target, damage, speed) {
    // Call parent constructor, projectile type is "ice"
    super(scene, position, target, damage, speed, 'ice');
  }

  /**
   * Build 3D mesh
   * - Uses cone geometry (ConeGeometry)
   * - Applies Phong lighting material (MeshPhongMaterial)
   * - Sets transparency and glow effect
   *
   * Original code logic or class name before decompilation: `_buildMesh()`
   */
  _buildMesh() {
    // Create cone geometry (radius 0.12, height 0, no base)
    const geometry = new THREE.ConeGeometry(0.12, 0);

    // Create Phong lighting material
    const material = new THREE.MeshPhongMaterial({
      color: 0x66B9FF,        // Blue (RGB: 102, 185, 255)
      emissive: 0x224666,     // Dark blue glow (RGB: 34, 70, 102)
      transparent: true,      // Enable transparency
      opacity: 0.8            // Opacity 80%
    });

    // Create mesh
    this.mesh = new THREE.Mesh(geometry, material);

    // Set position
    this.mesh.position.copy(this.position);

    // Add to scene
    this.scene.add(this.mesh);
  }

  /**
   * Update projectile state
   * @param {number} deltaTime - Time delta (seconds)
   * @returns {boolean} Whether alive
   *
   * Original code logic or class name before decompilation: `update(e)`
   */
  update(deltaTime) {
    // Call parent update method (handles movement and collision detection)
    const isAlive = super.update(deltaTime);

    // Add self-rotation animation effect
    if (this.mesh) {
      // X axis rotation (10 radians per second)
      this.mesh.rotation.x += deltaTime * 10;

      // Z axis rotation (8 radians per second)
      this.mesh.rotation.z += deltaTime * 8;
    }

    return isAlive;
  }
}
