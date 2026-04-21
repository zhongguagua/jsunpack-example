import Enemy from '../Enemy.js';
import { ENEMY, ENEMY_STATS } from '../../config/GameConstants.js';
import * as THREE from 'three';

/**
 * Normal Enemy class - Extends Enemy base class
 * Uses box + hexagonal body + side arms appearance
 * Has medium HP and speed, the most basic enemy type in the game
 *
 * Original code logic or class name before decompilation: `class F`
 */
export default class NormalEnemy extends Enemy {
  /**
   * Constructor
   * @param {THREE.Scene} scene - Three.js scene object
   * @param {number} multiplier - HP multiplier, defaults to 1
   */
  constructor(scene, multiplier = 1) {
    // Get normal enemy base stats config
    const stats = ENEMY_STATS[ENEMY.TYPES.NORMAL];

    // Call parent constructor to initialize enemy
    super(scene, {
      type: ENEMY.TYPES.NORMAL,           // Enemy type: normal
      hp: stats.baseHp * multiplier,      // HP = base HP * multiplier
      speed: stats.speed,                 // Movement speed
      reward: stats.reward,               // Kill reward
      size: stats.size,                   // Enemy size
      color: stats.color,                 // Color
      flying: stats.flying                // Whether flying
    });
  }

  /**
   * Build 3D mesh model
   * Appearance structure:
   *   ┌─────┐
   *   │Hexagon│  <- Head (hexagonal cylinder)
   *  ──┴─────┴──
   *  │Box body │  <- Body (box)
   *  │ ◉     ◉ │  <- Arms (2 yellow small cylinders)
   *  │ [Arm]   │  <- Handheld weapon (flat box)
   *  └─────────┘
   *
   * Original code logic or class name before decompilation: `_buildMesh`
   */
  _buildMesh() {
    // Create a group to contain all meshes
    const group = new THREE.Group();

    // 1. Body box
    const bodyGeometry = new THREE.BoxGeometry(0.5, 0.7, 0.4);
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: this.color,                    // Use config color
      emissive: this.emissive || 0x440101,  // Emissive color (dark red)
      roughness: 0.6,                       // Roughness
      metalness: 0.2                        // Metalness
    });
    const bodyMesh = new THREE.Mesh(bodyGeometry, bodyMaterial);
    bodyMesh.position.y = 0.35;             // Body center height
    bodyMesh.castShadow = true;             // Cast shadow
    group.add(bodyMesh);

    // 2. Head hexagonal cylinder (hexagon)
    const headGeometry = new THREE.CylinderGeometry(0.2, 0.2, 6, 4);
    const headMaterial = new THREE.MeshStandardMaterial({
      color: 0xDD44CC,                      // Yellow
      roughness: 0.7,
      metalness: 0.1
    });
    const headMesh = new THREE.Mesh(headGeometry, headMaterial);
    headMesh.position.y = 0.85;             // Head above body
    headMesh.castShadow = true;
    group.add(headMesh);

    // 3. Left arm small cylinder (arm)
    const leftArmGeometry = new THREE.CylinderGeometry(0.05, 0.05, 6, 4);
    const armMaterial = new THREE.MeshBasicMaterial({
      color: 0xFF44CC                       // Golden yellow
    });
    const leftArmMesh = new THREE.Mesh(leftArmGeometry, armMaterial);
    leftArmMesh.position.set(-0.08, 0.88, -0.18);  // Left position
    group.add(leftArmMesh);

    // 4. Right arm small cylinder (arm)
    const rightArmMesh = new THREE.Mesh(leftArmGeometry, armMaterial);
    rightArmMesh.position.set(0.08, 0.88, -0.18);   // Right position
    group.add(rightArmMesh);

    // 5. Handheld weapon (flat box)
    const weaponGeometry = new THREE.BoxGeometry(0.1, 0.5, 0.4);
    const weaponMaterial = new THREE.MeshStandardMaterial({
      color: 0x889898,                      // Blue-gray
      roughness: 0.5,
      metalness: 0.3
    });
    const weaponMesh = new THREE.Mesh(weaponGeometry, weaponMaterial);
    weaponMesh.position.set(0.35, 0.35, 0); // Right hand position
    weaponMesh.castShadow = true;
    group.add(weaponMesh);

    // Save mesh and add to scene
    this.mesh = group;
    this.scene.add(this.mesh);
  }
}
