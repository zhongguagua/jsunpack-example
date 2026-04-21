import Tower from './Tower.js';
import { TOWER, TOWER_STATS } from '../../config/GameConstants.js';
import LightningProjectile from '../projectiles/LightningProjectile.js';

/**
 * Lightning Tower class
 *
 * Features:
 * - Chain area damage tower with low fire rate but can attack multiple targets simultaneously
 * - Gets chain count via getChainCount() (2-4 targets)
 * - Appearance: octagonal base + rotating coil + top orb + glow ring + three antennas
 * - Top orb and glow ring have pulsing blink effect
 * - Changes coil and orb glow color on upgrade
 *
 * Stats config:
 * - Range: 4-6 units (increases with level)
 * - Damage: 15-35 points
 * - Fire rate: 1.2-0.8 seconds/shot (increases with level)
 * - Chain count: 2-4 targets (increases with level)
 *
 * Original code logic or class name before decompilation: `class b extends C`
 */
export default class LightningTower extends Tower {
  /**
   * Constructor
   * @param {THREE.Scene} scene - Three.js scene object
   * @param {THREE.Vector3} gridPos - Grid position
   * @param {number} level - Tower level (0-2)
   */
  constructor(scene, gridPos, level) {
    // Call parent constructor, tower type is LIGHTNING
    super(scene, TOWER.TYPES.LIGHTNING, gridPos, level);
  }

  /**
   * Build 3D mesh
   *
   * Appearance structure:
   * - Octagonal base (cylinder, 8 sides)
   * - Rotating coil (open-ended cylinder)
   * - Top orb (cylinder, pulsing blink)
   * - Glow ring (torus)
   * - Three antennas (thin cylinders)
   *
   * Original code logic or class name before decompilation: `_buildMesh()`
   */
  _buildMesh() {
    // Create group object
    const group = new THREE.Group();

    // Get world coordinate position
    const worldPos = this._getWorldPos();

    // Get lightning tower config data
    const stats = TOWER_STATS[TOWER.TYPES.LIGHTNING];

    // ========== Create octagonal base ==========
    const baseGeometry = new THREE.CylinderGeometry(0.6, 0.8, 0.3, 8);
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

    // ========== Create rotating coil ==========
    // Use open-ended cylinder (radiusTop, radiusBottom, height, radialSegments, heightSegments, openEnded)
    const coilGeometry = new THREE.CylinderGeometryOpenEnded(0.3, 0.1, 32, 8, 2, 3);
    const coilMaterial = new THREE.MeshStandardMaterial({
      color: stats.color[0],
      emissive: stats.emissive[0],
      roughness: 0.3,
      metalness: 0.7
    });
    const coil = new THREE.Mesh(coilGeometry, coilMaterial);
    coil.position.y = 1;
    coil.castShadow = true;
    group.add(coil);

    // Save coil reference for subsequent animation
    this.coil = coil;

    // ========== Create top orb ==========
    const orbGeometry = new THREE.CylinderGeometry(0.2, 16, 12);
    const orbMaterial = new THREE.MeshStandardMaterial({
      color: 0xFFCCFC,         // Light pink (RGB: 255, 204, 252)
      emissive: stats.emissive[0],
      emissiveIntensity: 2,
      transparent: true,
      opacity: 0.8,
      roughness: 0.2,
      metalness: 0.5
    });
    const topOrb = new THREE.Mesh(orbGeometry, orbMaterial);
    topOrb.position.y = 1.5;
    topOrb.castShadow = true;
    group.add(topOrb);

    // Save orb reference for subsequent pulse animation
    this.topOrb = topOrb;

    // ========== Create glow ring ==========
    const ringGeometry = new THREE.TorusGeometry(0.7, 0.05, 8, 32);
    const ringMaterial = new THREE.MeshStandardMaterial({
      color: 0xFFCCFC,
      transparent: true,
      opacity: 0.4
    });
    const glowRing = new THREE.Mesh(ringGeometry, ringMaterial);
    glowRing.rotation.x = -Math.PI / 2;  // Rotate -90 degrees to lay flat
    glowRing.position.y = 0.31;
    group.add(glowRing);

    // Save glow ring reference for subsequent pulse animation
    this.glowRing = glowRing;

    // ========== Create three antennas ==========
    const antennaMaterial = new THREE.MeshStandardMaterial({
      color: 0x888888,         // Gray (RGB: 136, 136, 136)
      roughness: 0.3,
      metalness: 0.8
    });

    // Antenna position config (relative to center)
    const antennaPositions = [
      { x: 0, z: 0 },          // Center
      { x: 0.15, z: 0.15 },    // Front right
      { x: -0.15, z: 0.15 }    // Front left
    ];

    this.antennas = [];

    antennaPositions.forEach(pos => {
      // Create thin cylinder antenna
      const antennaGeometry = new THREE.CylinderGeometry(0.015, 0.015, 0.4, 6);
      const antenna = new THREE.Mesh(antennaGeometry, antennaMaterial);
      antenna.position.set(pos.x, 1.45, pos.z);
      antenna.castShadow = true;
      group.add(antenna);
      this.antennas.push(antenna);
    });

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
    // ========== Coil rotation animation ==========
    if (this.coil) {
      this.coil.rotation.y += deltaTime * 3;  // Rotate 3 radians per second
    }

    // ========== Top orb pulse animation ==========
    if (this.topOrb) {
      // Opacity pulse (0.2 ~ 0.8)
      this.topOrb.material.opacity = 0.5 + Math.sin(Date.now() * 0.005) * 0.3;

      // Emissive intensity pulse (1.0 ~ 2.0)
      this.topOrb.material.emissiveIntensity = 1.5 + Math.sin(Date.now() * 0.004) * 0.5;
    }

    // ========== Glow ring pulse animation ==========
    if (this.glowRing) {
      // Opacity pulse (0.1 ~ 0.4)
      this.glowRing.material.opacity = 0.25 + Math.sin(Date.now() * 0.003) * 0.15;
    }

    // Call parent update method (find target, fire, etc.)
    return super.update(deltaTime, enemies);
  }

  /**
   * Fire method
   * @param {Enemy} target - Target enemy
   * @returns {LightningProjectile} Created lightning projectile
   *
   * Original code logic or class name before decompilation: `_fire(e)`
   */
  _fire(target) {
    // Create projectile spawn position from tower position
    const spawnPos = this.mesh.position.clone();
    spawnPos.y += 1.5;  // Fire from orb height

    // Create lightning projectile (using existing LightningProjectile class)
    // Speed set to 100 (lightning is almost instant)
    return new LightningProjectile(this.scene, spawnPos, target, this.damage, 100);
  }

  /**
   * Update visual effects on upgrade
   * - Change coil color and glow
   * - Change orb glow color
   * - Change glow ring color
   *
   * Original code logic or class name before decompilation: `_updateVisual()`
   */
  _updateVisual() {
    const stats = TOWER_STATS[TOWER.TYPES.LIGHTNING];
    const color = stats.color[this.level];
    const emissive = stats.emissive[this.level];

    // Update coil color
    if (this.coil) {
      this.coil.material.color.setHex(color);
      this.coil.material.emissive.setHex(emissive);
    }

    // Update orb glow color
    if (this.topOrb) {
      this.topOrb.material.emissive.setHex(emissive);
    }

    // Update glow ring color
    if (this.glowRing) {
      this.glowRing.material.color.setHex(color);
    }
  }
}
