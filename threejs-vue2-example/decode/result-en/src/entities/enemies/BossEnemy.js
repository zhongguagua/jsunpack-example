import Enemy from '../Enemy.js';
import { ENEMY, ENEMY_STATS } from '../../config/GameConstants.js';
import * as THREE from 'three';

/**
 * Boss Enemy class - Extends Enemy base class
 * Uses extra-large box body + chest core + dual arms + double-layer aura appearance
 * Has ultra-high HP and special aura pulse animation, the final boss of the game
 *
 * Original code logic or class name before decompilation: `class z`
 */
export default class BossEnemy extends Enemy {
  /**
   * Constructor
   * @param {THREE.Scene} scene - Three.js scene object
   * @param {number} multiplier - HP multiplier, defaults to 1
   */
  constructor(scene, multiplier = 1) {
    // Get boss enemy base stats config
    const stats = ENEMY_STATS[ENEMY.TYPES.BOSS];

    // Call parent constructor to initialize enemy
    super(scene, {
      type: ENEMY.TYPES.BOSS,               // Enemy type: BOSS
      hp: stats.baseHp * multiplier,        // HP = base HP * multiplier (ultra-high HP)
      speed: stats.speed,                   // Movement speed
      reward: stats.reward,                 // Kill reward
      size: stats.size,                     // Enemy size
      color: stats.color,                   // Color
      flying: stats.flying                  // Whether flying
    });
  }

  /**
   * Build 3D mesh model
   * Appearance structure:
   *         ╱════╲
   *        ╱Outer aura╲  <- Outer aura (16-sided cylinder, pulse animation)
   *       ╱─────────╲
   *      ╱  Inner aura  ╲  <- Inner aura (12-sided cylinder, pulse animation)
   *     ┌─────────────┐
   *     │  ┌─────┐    │
   *     │  │Core │    │  <- Chest core (sphere, gold, named "chestCore")
   *     │  └─────┘    │
   *   ──┴─────────────┴──
   *   │   Extra-large box   │  <- Body (1.4 x 1.4 x 1.2)
   *   │ ◇           ◇ │  <- Dual arms (2 cones, gold)
   *   │ ┌─┐       ┌─┐ │  <- Side arms (2 small boxes)
   *   │ │Aura│   │Aura│ │  <- Hand aura (2 small cylinders, gold)
   *   └───────────────┘
   *
   * Original code logic or class name before decompilation: `_buildMesh`
   */
  _buildMesh() {
    // Create a group to contain all meshes
    const group = new THREE.Group();

    // 1. Extra-large box body
    const bodyGeometry = new THREE.BoxGeometry(1.4, 1.4, 1.2);
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: this.color,                    // Use config color
      emissive: this.emissive || 0x440001,  // Emissive color (dark purple)
      roughness: 0.5,                       // Roughness
      metalness: 0.3                        // Metalness
    });
    const bodyMesh = new THREE.Mesh(bodyGeometry, bodyMaterial);
    bodyMesh.position.y = 0.9;              // Body center height
    bodyMesh.castShadow = true;             // Cast shadow
    group.add(bodyMesh);

    // 2. Chest core sphere (gold glowing core)
    const coreGeometry = new THREE.SphereGeometry(0.2, 0);
    const coreMaterial = new THREE.MeshBasicMaterial({
      color: 0xFF6D40                       // Gold
    });
    const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
    coreMesh.position.set(0, 0.9, -0.6);    // Chest position
    coreMesh.name = "chestCore";            // Name for identification
    group.add(coreMesh);

    // 3. Dual arm cones (gold-orange)
    const armGeometry = new THREE.ConeGeometry(0.15, 0.6, 4);
    const armMaterial = new THREE.MeshStandardMaterial({
      color: 0xCC933,                       // Gold-orange
      emissive: 0x33200,                    // Emissive color
      roughness: 0.4,
      metalness: 0.6
    });

    // Left arm
    const leftArmMesh = new THREE.Mesh(armGeometry, armMaterial);
    leftArmMesh.position.set(-0.4, 1.9, 0); // Upper left position
    leftArmMesh.rotation.z = 0.3;           // Tilt outward
    leftArmMesh.castShadow = true;
    group.add(leftArmMesh);

    // Right arm
    const rightArmMesh = new THREE.Mesh(armGeometry, armMaterial);
    rightArmMesh.position.set(0.4, 1.9, 0);  // Upper right position
    rightArmMesh.rotation.z = -0.3;          // Tilt outward (mirrored)
    rightArmMesh.castShadow = true;
    group.add(rightArmMesh);

    // 4. Hand aura cylinders (gold)
    const handAuraGeometry = new THREE.CylinderGeometry(0.12, 0.12, 6, 4);
    const handAuraMaterial = new THREE.MeshBasicMaterial({
      color: 0xFF600                         // Gold
    });

    // Left hand aura
    const leftHandAuraMesh = new THREE.Mesh(handAuraGeometry, handAuraMaterial);
    leftHandAuraMesh.position.set(-0.3, 1.2, -0.6);  // Left hand position
    group.add(leftHandAuraMesh);

    // Right hand aura
    const rightHandAuraMesh = new THREE.Mesh(handAuraGeometry, handAuraMaterial);
    rightHandAuraMesh.position.set(0.3, 1.2, -0.6);   // Right hand position
    group.add(rightHandAuraMesh);

    // 5. Side arm small boxes (brown)
    const sideArmGeometry = new THREE.BoxGeometry(0.4, 0.4, 0.4);
    const sideArmMaterial = new THREE.MeshStandardMaterial({
      color: 0x66222,                       // Brown
      roughness: 0.6,
      metalness: 0.3
    });

    // Left side arm
    const leftSideArmMesh = new THREE.Mesh(sideArmGeometry, sideArmMaterial);
    leftSideArmMesh.position.set(-0.9, 1.2, 0);  // Left position
    leftSideArmMesh.castShadow = true;
    group.add(leftSideArmMesh);

    // Right side arm
    const rightSideArmMesh = new THREE.Mesh(sideArmGeometry, sideArmMaterial);
    rightSideArmMesh.position.set(0.9, 1.2, 0);   // Right position
    rightSideArmMesh.castShadow = true;
    group.add(rightSideArmMesh);

    // 6. Outer aura cylinder (16 sides, transparent)
    const outerAuraGeometry = new THREE.CylinderGeometry(1.5, 1.5, 16, 12);
    const outerAuraMaterial = new THREE.MeshBasicMaterial({
      color: 0xFF600,                       // Gold
      transparent: true,                    // Enable transparency
      opacity: 0.1,                         // Opacity
      side: THREE.BackSide                  // Back-side rendering
    });
    const outerAuraMesh = new THREE.Mesh(outerAuraGeometry, outerAuraMaterial);
    outerAuraMesh.position.y = 0.9;         // Same height as body
    outerAuraMesh.name = "outerAura";       // Name for identification
    group.add(outerAuraMesh);

    // 7. Inner aura cylinder (12 sides, transparent)
    const innerAuraGeometry = new THREE.CylinderGeometry(1, 1, 12, 8);
    const innerAuraMaterial = new THREE.MeshBasicMaterial({
      color: 0xFF6D40,                      // Gold
      transparent: true,                    // Enable transparency
      opacity: 0.08,                        // Opacity
      side: THREE.BackSide                  // Back-side rendering
    });
    const innerAuraMesh = new THREE.Mesh(innerAuraGeometry, innerAuraMaterial);
    innerAuraMesh.position.y = 0.9;         // Same height as body
    innerAuraMesh.name = "innerAura";       // Name for animation identification
    group.add(innerAuraMesh);

    // Save mesh and add to scene
    this.mesh = group;
    this.scene.add(this.mesh);
  }

  /**
   * Update enemy state
   * Call parent update method and add aura pulse animation
   *
   * Original code logic or class name before decompilation: `update`
   * @param {number} deltaTime - Time delta (seconds)
   * @param {PathManager} pathManager - Path manager object
   */
  update(deltaTime, pathManager) {
    // Call parent update method for movement and HP bar update
    super.update(deltaTime, pathManager);

    // Aura pulse animation
    if (this.mesh) {
      // Use current time to drive sine wave animation (slower frequency)
      const time = Date.now() * 0.003;

      // Traverse mesh group, find inner aura and apply pulse effect
      this.mesh.traverse((child) => {
        if (child.name === "innerAura") {
          // Scale pulse: 1 + sin(time) * 0.15
          // Produces 0.85 ~ 1.15x scaling
          const scale = 1 + Math.sin(time) * 0.15;
          child.scale.set(scale, scale, scale);

          // Opacity pulse: 0.05 + sin(time) * 0.03
          // Produces 0.02 ~ 0.08 opacity variation
          child.material.opacity = 0.05 + Math.sin(time) * 0.03;
        }
      });
    }
  }
}
