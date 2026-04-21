import Projectile from './Projectile.js';

/**
 * Sniper Tower Projectile class
 *
 * Features:
 * - Extends projectile base class
 * - Uses elongated cylinder appearance
 * - Has high speed and tracking capability
 * - Always faces toward target movement (real-time lookAt)
 *
 * Original code logic or class name before decompilation: `class G extends R.A`
 */
export default class SniperProjectile extends Projectile {
  /**
   * Constructor
   * @param {THREE.Scene} scene - Three.js scene object
   * @param {THREE.Vector3} position - Launch position
   * @param {Enemy} target - Target enemy object
   * @param {number} damage - Damage value
   * @param {number} speed - Projectile speed
   */
  constructor(scene, position, target, damage, speed) {
    // Call parent constructor, projectile type is "sniper"
    super(scene, position, target, damage, speed, 'sniper');
  }

  /**
   * Build 3D mesh
   * - Uses group object to combine multiple geometries
   * - Thin cylinder as body (0.02 x 0.04 x 0.8)
   * - Slightly thicker cylinder as tail (0.08 x 6 x 4)
   * - Uses standard material (MeshStandardMaterial)
   *
   * Original code logic or class name before decompilation: `_buildMesh()`
   */
  _buildMesh() {
    // Create group object
    const group = new THREE.Group();

    // ========== Create thin elongated body ==========
    // Cylinder (top radius 0.02, bottom radius 0.04, height 0.8, 4 sides)
    const bodyGeometry = new THREE.CylinderGeometry(0.02, 0.04, 0.8, 4);
    bodyGeometry.rotateX(Math.PI / 2);  // Rotate 90 degrees to align along Z axis

    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: 0xFFBEBE,         // Light pink (RGB: 255, 190, 190)
      transparent: true,
      opacity: 0.9
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    group.add(body);

    // ========== Create tail ==========
    // Cylinder (radius 0.08, height 6, 6 sides)
    const tailGeometry = new THREE.CylinderGeometry(0.08, 6, 4);
    const tailMaterial = new THREE.MeshStandardMaterial({
      color: 0xFFC8F9          // Light purple-pink (RGB: 255, 200, 249)
    });
    const tail = new THREE.Mesh(tailGeometry, tailMaterial);
    tail.position.z = -0.4;  // Place at rear of body
    group.add(tail);

    // Set position
    group.position.copy(this.position);

    // Save mesh reference
    this.mesh = group;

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

    // ========== Real-time face toward target ==========
    if (this.mesh && this.target && !this.target.isDead) {
      // Always face target position
      this.mesh.lookAt(this.target.mesh.position);
    }

    return isAlive;
  }
}
