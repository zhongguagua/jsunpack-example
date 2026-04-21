import Tower from './Tower.js';
import { TOWER, TOWER_STATS } from '../../config/GameConstants.js';
import SniperProjectile from '../projectiles/SniperProjectile.js';

/**
 * Sniper Tower class
 *
 * Features:
 * - Ultra-long range single-target high damage tower with very low fire rate but extremely high damage and range
 * - Appearance: octagonal base + long barrel body + rotatable head group + scope + laser ring
 * - Head group can rotate independently to aim (only rotates head, not base)
 * - Changes scope and ring glow color on upgrade
 *
 * Stats config:
 * - Range: 10-15 units (increases with level, ultra-long range)
 * - Damage: 50-150 points (extremely high damage)
 * - Fire rate: 2.0-1.5 seconds/shot (very low fire rate)
 *
 * Original code logic or class name before decompilation: `class x extends C`
 */
export default class SniperTower extends Tower {
  /**
   * Constructor
   * @param {THREE.Scene} scene - Three.js scene object
   * @param {THREE.Vector3} gridPos - Grid position
   * @param {number} level - Tower level (0-2)
   */
  constructor(scene, gridPos, level) {
    // Call parent constructor, tower type is SNIPER
    super(scene, TOWER.TYPES.SNIPER, gridPos, level);
  }

  /**
   * Build 3D mesh
   *
   * Appearance structure:
   * - Octagonal base (cylinder, 8 sides)
   * - Long barrel body (cylinder)
   * - Glow ring (torus)
   * - Rotatable head group (includes scope, lens, laser ring)
   *
   * Original code logic or class name before decompilation: `_buildMesh()`
   */
  _buildMesh() {
    // Create main group object
    const group = new THREE.Group();

    // Get world coordinate position
    const worldPos = this._getWorldPos();

    // Get sniper tower config data
    const stats = TOWER_STATS[TOWER.TYPES.SNIPER];

    // ========== Create octagonal base ==========
    const baseGeometry = new THREE.CylinderGeometry(0.5, 0.7, 0.3, 8);
    const baseMaterial = new THREE.MeshStandardMaterial({
      color: 0x555500,         // Dark yellow (RGB: 85, 85, 0)
      roughness: 0.7,
      metalness: 0.15
    });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = 0.15;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    // ========== Create long barrel body ==========
    const barrelGeometry = new THREE.CylinderGeometry(0.15, 0.2, 1.5, 8);
    const barrelMaterial = new THREE.MeshStandardMaterial({
      color: 0x333333,         // Dark gray (RGB: 51, 51, 51)
      roughness: 0.3,
      metalness: 0.8
    });
    const barrel = new THREE.Mesh(barrelGeometry, barrelMaterial);
    barrel.position.y = 1;
    barrel.castShadow = true;
    barrel.receiveShadow = true;
    group.add(barrel);

    // ========== Create glow ring ==========
    const ringGeometry = new THREE.TorusGeometry(0.6, 0.04, 8, 32);
    const ringMaterial = new THREE.MeshStandardMaterial({
      color: 0xAAACCA,         // Light blue-gray (RGB: 170, 172, 202)
      transparent: true,
      opacity: 0.5
    });
    const glowRing = new THREE.Mesh(ringGeometry, ringMaterial);
    glowRing.rotation.x = -Math.PI / 2;  // Rotate -90 degrees to lay flat
    glowRing.position.y = 0.31;
    group.add(glowRing);

    // Save glow ring reference
    this.glowRing = glowRing;

    // ========== Create rotatable head group ==========
    const headGroup = new THREE.Group();
    headGroup.position.y = 1.8;

    // --- Scope ---
    const scopeGeometry = new THREE.CylinderGeometry(0.1, 0.1, 0.6, 8);
    scopeGeometry.rotateX(Math.PI / 2);  // Rotate 90 degrees
    const scopeMaterial = new THREE.MeshStandardMaterial({
      color: stats.color[0],
      emissive: stats.emissive[0],
      roughness: 0.4,
      metalness: 0.5,
      flatShading: true
    });
    const scope = new THREE.Mesh(scopeGeometry, scopeMaterial);
    scope.position.z = -0.3;
    scope.castShadow = true;
    headGroup.add(scope);

    // Save scope material reference
    this.scopeMat = scopeMaterial;

    // --- Lens ---
    const lensGeometry = new THREE.CylinderGeometry(0.08, 8, 6);
    const lensMaterial = new THREE.MeshStandardMaterial({
      color: 0xFFBFC4,         // Light pink (RGB: 255, 191, 196)
      emissive: 0xFFAC32,      // Orange glow (RGB: 255, 172, 50)
      emissiveIntensity: 1,
      roughness: 0.3,
      metalness: 0.2
    });
    const lens = new THREE.Mesh(lensGeometry, lensMaterial);
    lens.position.z = -0.6;
    lens.castShadow = true;
    headGroup.add(lens);

    // Save lens material reference
    this.lensMat = lensMaterial;

    // --- Laser ring ---
    const laserRingGeometry = new THREE.TorusGeometry(0.1, 0.02, 8, 16);
    const laserRingMaterial = new THREE.MeshStandardMaterial({
      color: 0x333333,         // Dark gray
      roughness: 0.3,
      metalness: 0.8
    });
    const laserRing = new THREE.Mesh(laserRingGeometry, laserRingMaterial);
    laserRing.position.z = -0.6;
    laserRing.castShadow = true;
    headGroup.add(laserRing);

    // Add head group to main group
    group.add(headGroup);

    // Save head group reference
    this.headGroup = headGroup;

    // Set entire group position
    group.position.copy(worldPos);

    // Save mesh reference
    this.mesh = group;

    // Add to scene
    this.scene.add(this.mesh);
  }

  /**
   * Aim at target (only rotate head group)
   * @param {Enemy} target - Target enemy
   *
   * Original code logic or class name before decompilation: `_lookAtTarget(e)`
   */
  _lookAtTarget(target) {
    if (this.headGroup) {
      // Get head group current position
      const headPos = new THREE.Vector3();
      this.headGroup.getWorldPosition(headPos);

      // Get target position
      const targetPos = target.mesh.position.clone();
      targetPos.y = headPos.y;  // Keep same height, only rotate horizontally

      // Head group faces target
      this.headGroup.lookAt(targetPos);
    }
  }

  /**
   * Fire method
   * @param {Enemy} target - Target enemy
   * @returns {SniperProjectile} Created sniper projectile
   *
   * Original code logic or class name before decompilation: `_fire(e)`
   */
  _fire(target) {
    // Create projectile spawn position from tower position
    const spawnPos = this.mesh.position.clone();
    spawnPos.y += 1.8;  // Fire from head height

    // Create sniper projectile
    return new SniperProjectile(
      this.scene,
      spawnPos,
      target,
      this.damage,
      TOWER_STATS[TOWER.TYPES.SNIPER].projectileSpeed
    );
  }

  /**
   * Update visual effects on upgrade
   * - Change scope color and glow
   * - Change glow ring color
   * - Change lens glow color
   * - Traverse head group all meshes, update matching colors
   *
   * Original code logic or class name before decompilation: `_updateVisual()`
   */
  _updateVisual() {
    const stats = TOWER_STATS[TOWER.TYPES.SNIPER];
    const color = stats.color[this.level];
    const emissive = stats.emissive[this.level];

    // Update scope color and glow
    if (this.scopeMat) {
      this.scopeMat.color.setHex(color);
      this.scopeMat.emissive.setHex(emissive);
    }

    // Update glow ring color
    if (this.glowRing) {
      this.glowRing.material.color.setHex(color);
    }

    // Update lens glow color (fixed to orange)
    if (this.lensMat) {
      this.lensMat.emissive.setHex(0xFFAC32);
    }

    // Traverse head group all meshes, update matching colors
    if (this.headGroup) {
      this.headGroup.traverse(mesh => {
        if (mesh.isMesh && mesh.material && mesh.material.color) {
          const currentColor = mesh.material.color.getHex();

          // If current color matches any level config color, update
          if (currentColor === stats.color[0] ||
              currentColor === stats.color[1] ||
              currentColor === stats.color[2]) {
            mesh.material.color.setHex(color);
          }

          // Update emissive color
          if (mesh.material.emissive) {
            const currentEmissive = mesh.material.emissive.getHex();

            if (currentEmissive === stats.emissive[0] ||
                currentEmissive === stats.emissive[1] ||
                currentEmissive === stats.emissive[2]) {
              mesh.material.emissive.setHex(emissive);
            }
          }
        }
      });
    }
  }
}
