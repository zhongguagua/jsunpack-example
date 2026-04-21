import Enemy from '../Enemy.js';
import { ENEMY, ENEMY_STATS } from '../../config/GameConstants.js';
import * as THREE from 'three';

/**
 * Fast Enemy class - Extends Enemy base class
 * Uses cone body + tail glow ring + three tentacles appearance
 * Has low HP but high speed, appearance resembles an alien insect form
 *
 * Original code logic or class name before decompilation: `class D`
 */
export default class FastEnemy extends Enemy {
  /**
   * Constructor
   * @param {THREE.Scene} scene - Three.js scene object
   * @param {number} multiplier - HP multiplier, defaults to 1
   */
  constructor(scene, multiplier = 1) {
    // Get fast enemy base stats config
    const stats = ENEMY_STATS[ENEMY.TYPES.FAST];

    // Call parent constructor to initialize enemy
    super(scene, {
      type: ENEMY.TYPES.FAST,               // Enemy type: fast
      hp: stats.baseHp * multiplier,        // HP = base HP * multiplier
      speed: stats.speed,                   // Movement speed (high)
      reward: stats.reward,                 // Kill reward
      size: stats.size,                     // Enemy size
      color: stats.color,                   // Color
      flying: stats.flying                  // Whether flying
    });
  }

  /**
   * Build 3D mesh model
   * Appearance structure:
   *       ╱╲
   *      ╱Cone╲   <- Body (cone, tail pointing down)
   *     ────────
   *   ┌────┐┌────┐  <- Tentacles (3 semi-transparent boxes)
   *   │Tent││Tent│
   *   └────┘└────┘
   *
   * Original code logic or class name before decompilation: `_buildMesh`
   */
  _buildMesh() {
    // Create a group to contain all meshes
    const group = new THREE.Group();

    // 1. Body cone (tip pointing up)
    const bodyGeometry = new THREE.ConeGeometry(0.25, 0.8, 6);
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: this.color,                    // Use config color
      emissive: this.emissive || 0x440400,  // Emissive color (dark orange)
      roughness: 0.5,                       // Roughness
      metalness: 0.2                        // Metalness
    });
    const bodyMesh = new THREE.Mesh(bodyGeometry, bodyMaterial);
    bodyMesh.position.y = 0.4;              // Body center height
    bodyMesh.castShadow = true;             // Cast shadow
    group.add(bodyMesh);

    // 2. Tail glow ring (inverted cone, transparent)
    const tailGeometry = new THREE.ConeGeometry(0.15, 0.5, 4);
    const tailMaterial = new THREE.MeshBasicMaterial({
      color: 0xFF94CC,                      // Orange
      transparent: true,                    // Enable transparency
      opacity: 0.6                          // Opacity
    });
    const tailMesh = new THREE.Mesh(tailGeometry, tailMaterial);
    tailMesh.position.y = 0.15;             // Tail below body
    tailMesh.rotation.x = Math.PI;          // Inverted (180 degrees)
    group.add(tailMesh);

    // 3. Three tentacles (semi-transparent flat boxes)
    const tentacleMaterial = new THREE.MeshBasicMaterial({
      color: 0xFFE66,                       // Light orange
      transparent: true,
      opacity: 0.4
    });

    // First tentacle (left side)
    const tentacle1Geometry = new THREE.BoxGeometry(0.04, 0.02, 0.6);
    const tentacle1Mesh = new THREE.Mesh(tentacle1Geometry, tentacleMaterial);
    tentacle1Mesh.position.set(-0.1, 0.35, 0.3);
    group.add(tentacle1Mesh);

    // Second tentacle (right side)
    const tentacle2Geometry = new THREE.BoxGeometry(0.04, 0.02, 0.5);
    const tentacle2Mesh = new THREE.Mesh(tentacle2Geometry, tentacleMaterial);
    tentacle2Mesh.position.set(0.1, 0.45, 0.25);
    group.add(tentacle2Mesh);

    // Third tentacle (middle)
    const tentacle3Geometry = new THREE.BoxGeometry(0.04, 0.02, 0.4);
    const tentacle3Mesh = new THREE.Mesh(tentacle3Geometry, tentacleMaterial);
    tentacle3Mesh.position.set(0, 0.3, 0.35);
    group.add(tentacle3Mesh);

    // Save mesh and add to scene
    this.mesh = group;
    this.scene.add(this.mesh);
  }
}
