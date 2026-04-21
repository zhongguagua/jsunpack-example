import * as THREE from 'three';

/**
 * Effect Manager - Responsible for creating and managing game visual effects
 * Includes enemy death explosion effects (colored particles + flash ring), weapon hit effects (particle effects for different weapon types)
 * Effects have lifecycle management, automatically update and destroy, and properly release Three.js geometry and material resources
 *
 * Supported effect types:
 * - Explosion effect (explosion): Colored particles + spark particles + flash ring
 * - Hit effect (hit): Create particles of different colors based on weapon type
 * - Death effect (death): Create colored particles based on enemy color + flash sphere
 * - Lightning effect (lightning): Lightning chain effect (glow + core dual line)
 *
 * Original code logic or class name before decompilation: `class B`
 */
export default class EffectManager {
  /**
   * Constructor
   * @param {THREE.Scene} scene - Three.js scene object
   */
  constructor(scene) {
    this.scene = scene;
    this.effects = [];  // Effect array, stores all active effects
  }

  /**
   * Clean up all Three.js resources for a single effect
   * Includes geometry, materials, and attached glowMesh, ringMesh, flashSphere
   *
   * Original code logic or class name before decompilation: `_disposeEffect`
   * @param {Object} effect - Effect object
   */
  _disposeEffect(effect) {
    const mesh = effect.mesh;

    if (mesh) {
      // If it's a Group type, traverse and clean up all child objects
      if (mesh.isGroup) {
        mesh.traverse((child) => {
          if (child.geometry) {
            child.geometry.dispose();
          }
          if (child.material) {
            child.material.dispose();
          }
        });
      } else {
        // Single mesh, clean up directly
        if (mesh.geometry) {
          mesh.geometry.dispose();
        }
        if (mesh.material) {
          mesh.material.dispose();
        }
      }
    }

    // Clean up glow mesh (used by lightning effects)
    if (effect.glowMesh) {
      if (effect.glowMesh.geometry) {
        effect.glowMesh.geometry.dispose();
      }
      if (effect.glowMesh.material) {
        effect.glowMesh.material.dispose();
      }
    }

    // Clean up ring mesh (used by explosion effects)
    if (effect.ringMesh) {
      if (effect.ringMesh.geometry) {
        effect.ringMesh.geometry.dispose();
      }
      if (effect.ringMesh.material) {
        effect.ringMesh.material.dispose();
      }
    }

    // Clean up flash sphere mesh (used by death effects)
    if (effect.flashSphere) {
      if (effect.flashSphere.geometry) {
        effect.flashSphere.geometry.dispose();
      }
      if (effect.flashSphere.material) {
        effect.flashSphere.material.dispose();
      }
    }
  }

  /**
   * Create explosion effect
   * Contains 3 parts:
   * 1. Colored particle explosion (35 particles, 5 colors)
   * 2. Spark particles (15 particles, gold)
   * 3. Flash ring (torus geometry, rapidly expanding)
   *
   * Original code logic or class name before decompilation: `createExplosion`
   * @param {THREE.Vector3} position - Explosion position
   * @param {string} enemyType - Enemy type (unused, reserved parameter)
   */
  createExplosion(position, enemyType) {
    // ========== Part 1: Colored particle explosion ==========
    const particleCount = 35;
    const explosionGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = [];
    const colors = new Float32Array(particleCount * 3);

    // 5 colors: orange, red, yellow, gold, orange
    const colorPalette = [
      new THREE.Color(0xFF830),
      new THREE.Color(0xFF730),
      new THREE.Color(0xFF900),
      new THREE.Color(0xFF83),
      new THREE.Color(0xFF6D40)
    ];

    // Initialize particle positions, velocities and colors
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = position.x;
      positions[i * 3 + 1] = position.y;
      positions[i * 3 + 2] = position.z;

      // Random velocity: X and Z axes -5~5, Y axis 2~9
      velocities.push(
        (Math.random() - 0.5) * 10,  // X-axis velocity
        Math.random() * 7 + 2,        // Y-axis velocity (upward)
        (Math.random() - 0.5) * 10   // Z-axis velocity
      );

      // Randomly select color
      const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    explosionGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    explosionGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const explosionMaterial = new THREE.PointsMaterial({
      size: 0.35,
      transparent: true,
      opacity: 1,
      vertexColors: true,  // Enable vertex colors
      sizeAttenuation: true  // Enable size attenuation
    });

    const explosionPoints = new THREE.Points(explosionGeometry, explosionMaterial);
    this.scene.add(explosionPoints);

    // Add to effect array
    this.effects.push({
      type: 'explosion',
      mesh: explosionPoints,
      velocities: velocities,
      life: 0.7,      // Current life
      maxLife: 0.7    // Maximum life
    });

    // ========== Part 2: Spark particles ==========
    const sparkCount = 15;
    const sparkGeometry = new THREE.BufferGeometry();
    const sparkPositions = new Float32Array(sparkCount * 3);
    const sparkVelocities = [];

    for (let i = 0; i < sparkCount; i++) {
      sparkPositions[i * 3] = position.x;
      sparkPositions[i * 3 + 1] = position.y + 0.2;  // Slightly raised
      sparkPositions[i * 3 + 2] = position.z;

      // Larger random velocity
      sparkVelocities.push(
        (Math.random() - 0.5) * 12,
        Math.random() * 9 + 3,
        (Math.random() - 0.5) * 12
      );
    }

    sparkGeometry.setAttribute('position', new THREE.Float32BufferAttribute(sparkPositions, 3));

    const sparkMaterial = new THREE.PointsMaterial({
      color: 0xFF9E64,  // Gold
      size: 0.18,
      transparent: true,
      opacity: 0.9,
      sizeAttenuation: true
    });

    const sparkPoints = new THREE.Points(sparkGeometry, sparkMaterial);
    this.scene.add(sparkPoints);

    this.effects.push({
      type: 'explosion',
      mesh: sparkPoints,
      velocities: sparkVelocities,
      life: 0.5,
      maxLife: 0.5
    });

    // ========== Part 3: Flash ring ==========
    const ringGeometry = new THREE.TorusGeometry(0.3, 0.08, 8, 24);
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0xFF9ECC,  // Gold
      transparent: true,
      opacity: 0.9
    });
    const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial);
    ringMesh.position.copy(position);
    ringMesh.position.y += 0.3;  // Raise to explosion center
    ringMesh.rotation.x = Math.PI / 2;  // Rotate 90 degrees to make horizontal
    this.scene.add(ringMesh);

    this.effects.push({
      type: 'flashRing',
      mesh: ringMesh,
      life: 0.5,
      maxLife: 0.5
    });
  }

  /**
   * Create hit effect
   * Create hit effects with different colors and particle counts based on weapon type
   *
   * Weapon type mapping:
   * - arrow (Arrow Tower): Light red (0xCC6666), 12 particles
   * - cannon (Cannon Tower): Orange (0xFF9983), 18 particles
   * - ice (Ice Tower): Blue (0x669FFF), 12 particles
   * - lightning (Lightning Tower): Yellow (0xFF9914), 9 particles
   * - sniper (Sniper Tower): Pink (0xFF99A6), 8 particles
   * - Default: White (0xFFFFFF), 12 particles
   *
   * Original code logic or class name before decompilation: `createHitEffect`
   * @param {THREE.Vector3} position - Hit position
   * @param {string} weaponType - Weapon type
   */
  createHitEffect(position, weaponType) {
    // Set color and particle count based on weapon type
    let color = 0xFFFFFF;  // Default white
    let particleCount = 12;  // Default particle count

    switch (weaponType) {
      case 'arrow':
        color = 0xCC6666;  // Light red
        particleCount = 12;
        break;
      case 'cannon':
        color = 0xFF9983;  // Orange
        particleCount = 18;
        break;
      case 'ice':
        color = 0x669FFF;  // Blue
        particleCount = 12;
        break;
      case 'lightning':
        color = 0xFF9914;  // Yellow
        particleCount = 9;
        break;
      case 'sniper':
        color = 0xFF99A6;  // Pink
        particleCount = 8;
        break;
    }

    // Create particle geometry
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = [];

    // Initialize particle positions and velocities
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = position.x;
      positions[i * 3 + 1] = position.y;
      positions[i * 3 + 2] = position.z;

      // Random velocity: X and Z axes -3~3, Y axis 1~5
      velocities.push(
        (Math.random() - 0.5) * 6,
        Math.random() * 4 + 1,
        (Math.random() - 0.5) * 6
      );
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: color,
      size: 0.25,
      transparent: true,
      opacity: 1,
      sizeAttenuation: true
    });

    const points = new THREE.Points(geometry, material);
    this.scene.add(points);

    // Add to effect array
    this.effects.push({
      type: 'hit',
      mesh: points,
      velocities: velocities,
      life: 0.4,
      maxLife: 0.4
    });
  }

  /**
   * Create death effect
   * Create colored particle explosion and flash sphere based on enemy color
   *
   * Original code logic or class name before decompilation: `createDeathEffect`
   * @param {Enemy} enemy - Dead enemy object
   */
  createDeathEffect(enemy) {
    const particleCount = 25;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = [];
    const colors = new Float32Array(particleCount * 3);

    // Get enemy color and convert to HSL
    const baseColor = new THREE.Color(enemy.color || 0xFF99A6);
    const hsl = {};
    baseColor.getHSL(hsl);

    // Create particles based on enemy color (with random variation)
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = enemy.mesh.position.x;
      positions[i * 3 + 1] = enemy.mesh.position.y + 0.5;  // Raise to enemy center
      positions[i * 3 + 2] = enemy.mesh.position.z;

      // Random velocity
      velocities.push(
        (Math.random() - 0.5) * 7,
        Math.random() * 6 + 2,
        (Math.random() - 0.5) * 7
      );

      // Based on enemy color, with random hue, saturation, and lightness variation
      const particleColor = new THREE.Color();
      particleColor.setHSL(
        (hsl.h + (Math.random() - 0.5) * 0.1 + 1) % 1,  // Hue variation +/-5%
        Math.min(1, hsl.s + (Math.random() - 0.5) * 0.2),  // Saturation variation
        Math.min(1, Math.max(0, hsl.l + (Math.random() - 0.5) * 0.3))  // Lightness variation
      );

      colors[i * 3] = particleColor.r;
      colors[i * 3 + 1] = particleColor.g;
      colors[i * 3 + 2] = particleColor.b;
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.35,
      transparent: true,
      opacity: 1,
      vertexColors: true,
      sizeAttenuation: true
    });

    const points = new THREE.Points(geometry, material);
    this.scene.add(points);

    this.effects.push({
      type: 'death',
      mesh: points,
      velocities: velocities,
      life: 0.8,
      maxLife: 0.8
    });

    // Create flash sphere
    const sphereGeometry = new THREE.CylinderGeometry(0.4, 0.4, 12, 8);
    const sphereMaterial = new THREE.MeshBasicMaterial({
      color: 0xFFFFFF,
      transparent: true,
      opacity: 0.7
    });
    const sphereMesh = new THREE.Mesh(sphereGeometry, sphereMaterial);
    sphereMesh.position.copy(enemy.mesh.position);
    sphereMesh.position.y += 0.5;
    this.scene.add(sphereMesh);

    this.effects.push({
      type: 'flashSphere',
      mesh: sphereMesh,
      life: 0.3,
      maxLife: 0.3
    });
  }

  /**
   * Create lightning bolt effect
   * Create a lightning chain with glow effect, including a core bright line and an outer glow line
   *
   * Original code logic or class name before decompilation: `createLightningBolt`
   * @param {THREE.Vector3} start - Start point
   * @param {THREE.Vector3} end - End point
   */
  createLightningBolt(start, end) {
    const segments = 12;  // Lightning segments
    const offset = 1.2;   // Random offset amount
    const points = [];

    // Generate points with random offset, creating jagged lightning
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      // No offset for start and end points, random offset for middle points
      const randomOffset = (i > 0 && i < segments) ? (Math.random() - 0.5) * offset : 0;

      const x = start.x + (end.x - start.x) * t + randomOffset;
      const y = start.y + (end.y - start.y) * t + randomOffset;
      const z = start.z + (end.z - start.z) * t + randomOffset;

      points.push(new THREE.Vector3(x, y, z));
    }

    // Create glow line (outer, thicker, low opacity)
    const glowGeometry = new THREE.BufferGeometry().setFromPoints(points);
    const glowMaterial = new THREE.LineBasicMaterial({
      color: 0xFF99A,  // Light yellow
      transparent: true,
      opacity: 0.35
    });
    const glowLine = new THREE.Line(glowGeometry, glowMaterial);
    this.scene.add(glowLine);

    // Create core line (bright line, opaque)
    const coreGeometry = new THREE.BufferGeometry().setFromPoints(points);
    const coreMaterial = new THREE.LineBasicMaterial({
      color: 0xFF9914,  // Yellow
      transparent: true,
      opacity: 1
    });
    const coreLine = new THREE.Line(coreGeometry, coreMaterial);
    this.scene.add(coreLine);

    this.effects.push({
      type: 'lightning',
      mesh: coreLine,
      glowMesh: glowLine,  // Save glow mesh reference
      life: 0.2,
      maxLife: 0.2
    });
  }

  /**
   * Update all effect states
   * Handle particle movement, gravity, opacity fade, scale animation, etc.
   * Automatically remove expired effects and clean up resources
   *
   * Original code logic or class name before decompilation: `update`
   * @param {number} deltaTime - Time delta (seconds)
   */
  update(deltaTime) {
    // Iterate from back to front for easy element removal
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const effect = this.effects[i];

      // Decrease life
      effect.life -= deltaTime;

      // If life has ended, remove the effect
      if (effect.life <= 0) {
        this.scene.remove(effect.mesh);

        // Remove attached meshes
        if (effect.glowMesh) {
          this.scene.remove(effect.glowMesh);
        }
        if (effect.ringMesh) {
          this.scene.remove(effect.ringMesh);
        }
        if (effect.flashSphere) {
          this.scene.remove(effect.flashSphere);
        }

        // Clean up resources
        this._disposeEffect(effect);

        // Remove from array
        this.effects.splice(i, 1);
        continue;
      }

      // Calculate life progress (0 = start, 1 = end)
      const progress = 1 - effect.life / effect.maxLife;

      // ========== Particle effects (explosion, hit, death) ==========
      if (effect.type === 'explosion' || effect.type === 'hit' || effect.type === 'death') {
        const positions = effect.mesh.geometry.attributes.position.array;

        // Update each particle position
        for (let j = 0; j < positions.length / 3; j++) {
          // Apply velocity
          positions[j * 3] += effect.velocities[j * 3] * deltaTime;       // X-axis
          positions[j * 3 + 1] += effect.velocities[j * 3 + 1] * deltaTime; // Y-axis
          positions[j * 3 + 2] += effect.velocities[j * 3 + 2] * deltaTime; // Z-axis

          // Apply gravity (Y-axis velocity decreases)
          effect.velocities[j * 3 + 1] -= deltaTime * 15;
        }

        // Mark position attribute as needing update
        effect.mesh.geometry.attributes.position.needsUpdate = true;

        // Opacity fades with life
        effect.mesh.material.opacity = 1 - progress;
      }

      // ========== Flash ring effect ==========
      if (effect.type === 'flashRing') {
        // Expanding scale: 1 + progress * 4
        const scale = 1 + progress * 4;
        effect.mesh.scale.set(scale, scale, scale);

        // Opacity fade
        effect.mesh.material.opacity = Math.max(0, (1 - progress) * 0.9);
      }

      // ========== Flash sphere effect ==========
      if (effect.type === 'flashSphere') {
        // Expanding scale: 1 + progress * 2
        const scale = 1 + progress * 2;
        effect.mesh.scale.set(scale, scale, scale);

        // Opacity fade
        effect.mesh.material.opacity = Math.max(0, (1 - progress) * 0.7);
      }

      // ========== Lightning effect ==========
      if (effect.type === 'lightning') {
        // Opacity fades with life
        const lifeRatio = effect.life / effect.maxLife;
        effect.mesh.material.opacity = lifeRatio;

        // Glow line opacity also fades
        if (effect.glowMesh) {
          effect.glowMesh.material.opacity = lifeRatio * 0.35;
        }
      }
    }
  }

  /**
   * Clear all effects
   * Remove all effects and clean up resources, typically called when game ends
   *
   * Original code logic or class name before decompilation: `clear`
   */
  clear() {
    // Iterate all effects and clean up
    this.effects.forEach((effect) => {
      this.scene.remove(effect.mesh);

      if (effect.glowMesh) {
        this.scene.remove(effect.glowMesh);
      }
      if (effect.ringMesh) {
        this.scene.remove(effect.ringMesh);
      }
      if (effect.flashSphere) {
        this.scene.remove(effect.flashSphere);
      }

      this._disposeEffect(effect);
    });

    // Clear effect array
    this.effects = [];
  }
}
