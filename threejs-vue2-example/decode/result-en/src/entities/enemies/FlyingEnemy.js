import Enemy from '../Enemy.js';
import { ENEMY, ENEMY_STATS } from '../../config/GameConstants.js';
import * as THREE from 'three';

/**
 * Flying Enemy class - Extends Enemy base class
 * Uses cylinder fuselage + top sphere + side wings appearance
 * Has flying ability and wing flapping animation, moves at aerial height
 *
 * Original code logic or class name before decompilation: `class H`
 */
export default class FlyingEnemy extends Enemy {
  /**
   * Constructor
   * @param {THREE.Scene} scene - Three.js scene object
   * @param {number} multiplier - HP multiplier, defaults to 1
   */
  constructor(scene, multiplier = 1) {
    // Get flying enemy base stats config
    const stats = ENEMY_STATS[ENEMY.TYPES.FLYING];

    // Call parent constructor to initialize enemy
    super(scene, {
      type: ENEMY.TYPES.FLYING,             // Enemy type: flying
      hp: stats.baseHp * multiplier,        // HP = base HP * multiplier
      speed: stats.speed,                   // Movement speed
      reward: stats.reward,                 // Kill reward
      size: stats.size,                     // Enemy size
      color: stats.color,                   // Color
      flying: true,                         // Enable flying
      flyHeight: stats.flyHeight            // Flying height
    });
  }

  /**
   * Build 3D mesh model
   * Appearance structure:
   *      ┌───┐
   *      │Sphre│  <- Top sphere (orange)
   *     ─┴───┴─
   *    │Cylndr body│  <- Fuselage (cylinder)
   *   ╱ ┌───┐ ╲
   *  ╱  │Wing│  ╲  <- Side wings (discs, can flap)
   * ╱    └───┘   ╲
   *
   * Original code logic or class name before decompilation: `_buildMesh`
   */
  _buildMesh() {
    // Create a group to contain all meshes
    const group = new THREE.Group();

    // 1. Cylinder fuselage
    const bodyGeometry = new THREE.CylinderGeometry(0.25, 0.25, 6, 4);
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: this.color,                    // Use config color
      emissive: this.emissive || 0x000A23,  // Emissive color (dark blue)
      roughness: 0.4,                       // Roughness
      metalness: 0.3                        // Metalness
    });
    const bodyMesh = new THREE.Mesh(bodyGeometry, bodyMaterial);
    bodyMesh.position.y = 0.25;             // Fuselage center height
    bodyMesh.castShadow = true;             // Cast shadow
    group.add(bodyMesh);

    // 2. Top sphere (orange decoration)
    const topGeometry = new THREE.CylinderGeometry(0.1, 0.1, 6, 4);
    const topMaterial = new THREE.MeshBasicMaterial({
      color: 0x889FF                         // Orange
    });
    const topMesh = new THREE.Mesh(topGeometry, topMaterial);
    topMesh.position.y = 0.25;              // Same height as fuselage
    group.add(topMesh);

    // 3. Side wings (discs)
    const wingMaterial = new THREE.MeshStandardMaterial({
      color: 0x44AA5,                       // Dark green
      emissive: 0x000A23,                   // Emissive color
      side: THREE.DoubleSide,               // Double-sided rendering
      transparent: true,                    // Enable transparency
      opacity: 0.7,                         // Opacity
      roughness: 0.3,
      metalness: 0.4
    });

    // Left wing
    const leftWingGeometry = new THREE.CircleGeometry(1, 0.3);
    const leftWingMesh = new THREE.Mesh(leftWingGeometry, wingMaterial);
    leftWingMesh.position.set(-0.4, 0.3, 0);  // Left position
    leftWingMesh.rotation.z = 0.3;            // Initial angle
    leftWingMesh.name = "leftWing";           // Name for animation identification
    group.add(leftWingMesh);

    // Right wing (clone material)
    const rightWingMesh = new THREE.Mesh(leftWingGeometry, wingMaterial.clone());
    rightWingMesh.position.set(0.4, 0.3, 0);   // Right position
    rightWingMesh.rotation.z = -0.3;           // Initial angle (mirrored)
    rightWingMesh.name = "rightWing";          // Name for animation identification
    group.add(rightWingMesh);

    // Save mesh and add to scene
    this.mesh = group;
    this.scene.add(this.mesh);
  }

  /**
   * Update enemy state
   * Call parent update method and add wing flapping animation
   *
   * Original code logic or class name before decompilation: `update`
   * @param {number} deltaTime - Time delta (seconds)
   * @param {PathManager} pathManager - Path manager object
   */
  update(deltaTime, pathManager) {
    // Call parent update method for movement and HP bar update
    super.update(deltaTime, pathManager);

    // Wing flapping animation
    if (this.mesh) {
      // Use current time to drive sine wave animation
      const time = Date.now() * 0.01;

      // Traverse mesh group, find wings and apply rotation
      this.mesh.traverse((child) => {
        if (child.name === "leftWing") {
          // Left wing: 0.3 + sin(time) * 0.4
          // Produces 0.3 ~ 0.7 radian oscillation
          child.rotation.z = 0.3 + Math.sin(time) * 0.4;
        } else if (child.name === "rightWing") {
          // Right wing: -0.3 - sin(time) * 0.4
          // Produces -0.3 ~ -0.7 radian oscillation (mirrored)
          child.rotation.z = -0.3 - Math.sin(time) * 0.4;
        }
      });
    }
  }
}
