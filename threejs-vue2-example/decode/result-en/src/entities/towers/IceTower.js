import Tower from './Tower.js';
import { TOWER, TOWER_STATS } from '../../config/GameConstants.js';
import IceProjectile from '../projectiles/IceProjectile.js';

/**
 * Ice Tower class
 *
 * Features:
 * - Slow single-target damage tower with medium fire rate and range
 * - Attacks apply slow effect to enemies (via getSlowFactor() and getSlowDuration())
 * - Appearance: hexagonal base + center crystal + orbital ice shards
 * - Ice shards orbit around the crystal
 * - Changes crystal and ice shard glow color on upgrade
 *
 * Stats config:
 * - Range: 5-7 units (increases with level)
 * - Damage: 10-30 points
 * - Fire rate: 0.6-0.4 seconds/shot (increases with level)
 * - Slow factor: 0.5 (50% speed)
 * - Slow duration: 2-3 seconds
 *
 * Original code logic or class name before decompilation: `class P extends C`
 */
export default class IceTower extends Tower {
  /**
   * Constructor
   * @param {THREE.Scene} scene - Three.js scene object
   * @param {THREE.Vector3} gridPos - Grid position
   * @param {number} level - Tower level (0-2)
   */
  constructor(scene, gridPos, level) {
    // Call parent constructor, tower type is ICE
    super(scene, TOWER.TYPES.ICE, gridPos, level);
  }

  /**
   * Build 3D mesh
   *
   * Appearance structure:
   * - Hexagonal base (cylinder, 6 sides)
   * - Center crystal (cone, transparent glow)
   * - Orbital ring (torus)
   * - 3 ice shards (cones, orbiting around the crystal)
   *
   * Original code logic or class name before decompilation: `_buildMesh()`
   */
  _buildMesh() {
    // Create group object
    const group = new THREE.Group();

    // Get world coordinate position
    const worldPos = this._getWorldPos();

    // Get ice tower config data
    const stats = TOWER_STATS[TOWER.TYPES.ICE];

    // ========== Create hexagonal base ==========
    const baseGeometry = new THREE.CylinderGeometry(0.6, 0.8, 0.3, 6);
    const baseMaterial = new THREE.MeshStandardMaterial({
      color: 0x555500,         // Dark yellow (RGB: 85, 85, 0)
      roughness: 0.7,
      metalness: 0.15
    });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = 0.15;
    base.castShadow = true;
    group.add(base);

    // ========== Create center crystal ==========
    const crystalGeometry = new THREE.ConeGeometry(0.5, 0);
    const crystalMaterial = new THREE.MeshStandardMaterial({
      color: stats.color[0],        // Level 0 color
      emissive: stats.emissive[0],  // Level 0 emissive color
      roughness: 0.1,
      metalness: 0.3,
      transparent: true,
      opacity: 0.85
    });
    const crystal = new THREE.Mesh(crystalGeometry, crystalMaterial);
    crystal.position.y = 1;
    crystal.castShadow = true;
    group.add(crystal);

    // Save crystal reference for subsequent animation and upgrade
    this.crystal = crystal;

    // ========== Create orbital ring ==========
    const orbitGeometry = new THREE.TorusGeometry(0.7, 0.05, 8, 16);
    const orbitMaterial = new THREE.MeshStandardMaterial({
      color: 0x66EFFF,         // Cyan (RGB: 102, 239, 255)
      transparent: true,
      opacity: 0.4
    });
    const orbit = new THREE.Mesh(orbitGeometry, orbitMaterial);
    orbit.position.y = 0.4;
    orbit.rotation.x = Math.PI / 2;  // Rotate 90 degrees to lay flat
    orbit.castShadow = true;
    group.add(orbit);

    // ========== Create 3 ice shards ==========
    this.iceShards = [];
    const shardCount = 3;

    for (let i = 0; i < shardCount; i++) {
      // Ice shard geometry (small cone)
      const shardGeometry = new THREE.ConeGeometry(0.12, 0);
      const shardMaterial = new THREE.MeshStandardMaterial({
        color: stats.color[0],
        emissive: stats.emissive[0],
        roughness: 0.1,
        metalness: 0.3,
        transparent: true,
        opacity: 0.75
      });
      const shard = new THREE.Mesh(shardGeometry, shardMaterial);
      shard.castShadow = true;

      // Calculate orbital position
      const angle = (Math.PI * 2 / shardCount) * i;  // Evenly distributed around the circle
      const radius = 0.7;

      shard.position.y = 1;

      // Save orbital animation parameters to userData
      shard.userData.orbitAngle = angle;
      shard.userData.orbitRadius = radius;
      shard.userData.orbitSpeed = 1.5;

      // Set initial position
      shard.position.x = Math.cos(angle) * radius;
      shard.position.z = Math.sin(angle) * radius;

      group.add(shard);
      this.iceShards.push(shard);
    }

    // Set entire group position
    group.position.copy(worldPos);

    // Save mesh reference
    this.mesh = group;

    // Add to scene
    this.scene.add(this.mesh);
  }

  /**
   * Update tower state
   * @param {number} deltaTime - Time delta (seconds)
   * @param {Enemy[]} enemies - Enemy array
   * @returns {boolean} Whether fired
   *
   * Original code logic or class name before decompilation: `update(e, t)`
   */
  update(deltaTime, enemies) {
    // ========== Crystal rotation animation ==========
    if (this.crystal) {
      this.crystal.rotation.y += deltaTime * 2;  // Rotate 2 radians per second
    }

    // ========== Ice shard orbital rotation animation ==========
    if (this.iceShards) {
      for (const shard of this.iceShards) {
        // Update orbital angle
        shard.userData.orbitAngle += deltaTime * shard.userData.orbitSpeed;

        const angle = shard.userData.orbitAngle;
        const radius = shard.userData.orbitRadius;

        // Calculate new position
        shard.position.x = Math.cos(angle) * radius;
        shard.position.z = Math.sin(angle) * radius;

        // Ice shard self-rotation
        shard.rotation.y += deltaTime * 3;
        shard.rotation.x += deltaTime * 2;
      }
    }

    // Call parent update method (find target, fire, etc.)
    return super.update(deltaTime, enemies);
  }

  /**
   * Fire method
   * @param {Enemy} target - Target enemy
   * @returns {IceProjectile} Created ice tower projectile
   *
   * Original code logic or class name before decompilation: `_fire(e)`
   */
  _fire(target) {
    // Create projectile spawn position from tower position
    const spawnPos = this.mesh.position.clone();
    spawnPos.y += 1;  // Fire from crystal height

    // Create ice tower projectile
    return new IceProjectile(
      this.scene,
      spawnPos,
      target,
      this.damage,
      TOWER_STATS[TOWER.TYPES.ICE].projectileSpeed
    );
  }

  /**
   * Update visual effects on upgrade
   * - Change crystal color and glow
   * - Change all ice shard colors and glow
   *
   * Original code logic or class name before decompilation: `_updateVisual()`
   */
  _updateVisual() {
    const stats = TOWER_STATS[TOWER.TYPES.ICE];
    const color = stats.color[this.level];
    const emissive = stats.emissive[this.level];

    // Update crystal color
    if (this.crystal) {
      this.crystal.material.color.setHex(color);
      this.crystal.material.emissive.setHex(emissive);
    }

    // Update all ice shard colors
    if (this.iceShards) {
      for (const shard of this.iceShards) {
        shard.material.color.setHex(color);
        shard.material.emissive.setHex(emissive);
      }
    }
  }
}
