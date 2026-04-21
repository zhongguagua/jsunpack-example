import Enemy from '../Enemy.js';
import { ENEMY, ENEMY_STATS } from '../../config/GameConstants.js';
import * as THREE from 'three';

/**
 * Tank Enemy class - Extends Enemy base class
 * Uses large box base + top cylinder + tetrahedral turret + side cannons appearance
 * Has high HP but low speed, the highest HP normal enemy in the game
 *
 * Original code logic or class name before decompilation: `class Y`
 */
export default class TankEnemy extends Enemy {
  /**
   * Constructor
   * @param {THREE.Scene} scene - Three.js scene object
   * @param {number} multiplier - HP multiplier, defaults to 1
   */
  constructor(scene, multiplier = 1) {
    // Get tank enemy base stats config
    const stats = ENEMY_STATS[ENEMY.TYPES.TANK];

    // Call parent constructor to initialize enemy
    super(scene, {
      type: ENEMY.TYPES.TANK,               // Enemy type: tank
      hp: stats.baseHp * multiplier,        // HP = base HP * multiplier (high HP)
      speed: stats.speed,                   // Movement speed (low)
      reward: stats.reward,                 // Kill reward
      size: stats.size,                     // Enemy size
      color: stats.color,                   // Color
      flying: stats.flying                  // Whether flying
    });
  }

  /**
   * Build 3D mesh model
   * Appearance structure:
   *       ┌─────┐
   *       │Cylndr│  <- Turret (cylinder)
   *      ╱┌───┐╲
   *     │ │Tgt │  │  <- Tetrahedral muzzle (cone)
   *    ──┴─────┴───
   *   │───────────│  <- Large box base
   *   │  ◉     ◉  │  <- Side cannons (2 cones)
   *   └───────────┘
   *
   * Original code logic or class name before decompilation: `_buildMesh`
   */
  _buildMesh() {
    // Create a group to contain all meshes
    const group = new THREE.Group();

    // 1. Large box base
    const baseGeometry = new THREE.BoxGeometry(0.9, 0.7, 0.7);
    const baseMaterial = new THREE.MeshStandardMaterial({
      color: this.color,                    // Use config color
      emissive: this.emissive || 0x221100,  // Emissive color (dark brown)
      roughness: 0.7,                       // Roughness
      metalness: 0.3                        // Metalness
    });
    const baseMesh = new THREE.Mesh(baseGeometry, baseMaterial);
    baseMesh.position.y = 0.55;             // Base center height
    baseMesh.castShadow = true;             // Cast shadow
    group.add(baseMesh);

    // 2. Top box (turret mount)
    const topBaseMaterial = new THREE.MeshStandardMaterial({
      color: 0x66666,                       // Dark gray
      roughness: 0.6,
      metalness: 0.5
    });
    const topBaseGeometry = new THREE.BoxGeometry(1, 0.3, 0.8);
    const topBaseMesh = new THREE.Mesh(topBaseGeometry, topBaseMaterial);
    topBaseMesh.position.y = 0.95;          // Top above base
    topBaseMesh.castShadow = true;
    group.add(topBaseMesh);

    // 3. Turret cylinder
    const turretGeometry = new THREE.CylinderGeometry(0.3, 0.3, 6, 4);
    const turretMaterial = new THREE.MeshStandardMaterial({
      color: 0x55555,                       // Gray
      roughness: 0.5,
      metalness: 0.4
    });
    const turretMesh = new THREE.Mesh(turretGeometry, turretMaterial);
    turretMesh.position.y = 1.15;           // Turret above top
    turretMesh.castShadow = true;
    group.add(turretMesh);

    // 4. Muzzle tetrahedron (box)
    const barrelGeometry = new THREE.BoxGeometry(0.25, 0.05, 0.05);
    const barrelMaterial = new THREE.MeshBasicMaterial({
      color: 0xFF777                         // Orange
    });
    const barrelMesh = new THREE.Mesh(barrelGeometry, barrelMaterial);
    barrelMesh.position.set(0, 1.15, -0.3); // Muzzle in front of turret
    group.add(barrelMesh);

    // 5. Left cannon (cone)
    const leftCannonGeometry = new THREE.ConeGeometry(0.08, 0.3, 4);
    const cannonMaterial = new THREE.MeshStandardMaterial({
      color: 0x55555,                       // Gray
      roughness: 0.5,
      metalness: 0.4
    });
    const leftCannonMesh = new THREE.Mesh(leftCannonGeometry, cannonMaterial);
    leftCannonMesh.position.set(-0.55, 1.1, 0);  // Left position
    leftCannonMesh.castShadow = true;
    group.add(leftCannonMesh);

    // 6. Right cannon (cone)
    const rightCannonMesh = new THREE.Mesh(leftCannonGeometry, cannonMaterial);
    rightCannonMesh.position.set(0.55, 1.1, 0);   // Right position
    rightCannonMesh.castShadow = true;
    group.add(rightCannonMesh);

    // Save mesh and add to scene
    this.mesh = group;
    this.scene.add(this.mesh);
  }
}
