/**
 * Enemy class
 *
 * Features:
 * - Defines core behavior for all enemies
 * - Health management (HP, max HP)
 * - Path following movement (position and direction based on path manager)
 * - Speed control (base speed, slow effect)
 * - Slow effect handling (slow factor, duration)
 * - Flying height support (flying enemies can fly over obstacles)
 * - HP bar display (Canvas texture + Sprite)
 * - Damage taking (HP reduction, death check)
 * - Resource cleanup (dispose meshes, materials, textures)
 *
 * Enemy types (distinguished by type parameter):
 * - NORMAL: Normal Enemy (balanced)
 * - FAST: Fast Enemy (high speed, low HP)
 * - TANK: Tank Enemy (high HP, low speed)
 * - FLYING: Flying Enemy (can fly over obstacles)
 * - BOSS: Boss Enemy (very high HP and reward)
 *
 * Original code logic or class name before decompilation: `class W`
 */
export default class Enemy {
  /**
   * Constructor
   * @param {THREE.Scene} scene - Three.js scene object
   * @param {Object} config - Enemy config object
   * @param {string} config.type - Enemy type
   * @param {number} config.hp - Health points
   * @param {number} config.speed - Movement speed
   * @param {number} config.reward - Kill reward
   * @param {number} config.size - Enemy size
   * @param {number} config.color - Color (hexadecimal)
   * @param {number} [config.emissive=0] - Emissive color (hexadecimal)
   * @param {boolean} [config.flying=false] - Whether flying
   * @param {number} [config.flyHeight=0] - Flying height
   *
   * Original code logic or class name before decompilation: `constructor(e, t)`
   */
  constructor(scene, config) {
    this.scene = scene;

    // ========== Basic info ==========
    this.type = config.type;
    this.hp = config.hp;
    this.maxHp = config.hp;
    this.speed = config.speed;
    this.baseSpeed = config.speed;
    this.reward = config.reward;
    this.size = config.size;
    this.color = config.color;
    this.emissive = config.emissive || 0;
    this.flying = config.flying || false;
    this.flyHeight = config.flyHeight || 0;

    // ========== Status flags ==========
    this.distanceTraveled = 0;    // Distance traveled
    this.reachedEnd = false;      // Has reached end
    this.isDead = false;          // Is dead

    // ========== Slow effect ==========
    this.slowFactor = 1;          // Slow factor (1.0 = no slow, 0.5 = 50% slow)
    this.slowTimer = 0;           // Slow duration (seconds)

    // ========== 3D object references ==========
    this.mesh = null;             // 3D mesh
    this.hpSprite = null;         // HP bar sprite
    this.hpCanvas = null;         // HP bar Canvas
    this.hpTexture = null;        // HP bar texture

    // ========== Build 3D objects ==========
    this._buildMesh();
    this._buildHpBar();
  }

  /**
   * Build 3D mesh
   * - Uses box geometry (BoxGeometry)
   * - Applies standard material (MeshStandardMaterial)
   * - Sets color and emissive effect
   * - Enables shadow casting
   *
   * Original code logic or class name before decompilation: `_buildMesh()`
   */
  _buildMesh() {
    // Create box geometry (size * 2)
    const geometry = new THREE.BoxGeometry(
      this.size * 2,
      this.size * 2,
      this.size * 2
    );

    // Create standard material
    const material = new THREE.MeshStandardMaterial({
      color: this.color,
      emissive: this.emissive,
      roughness: 0.6,
      metalness: 0.2
    });

    // Create mesh
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.castShadow = true;

    // Add to scene
    this.scene.add(this.mesh);
  }

  /**
   * Build HP bar
   * - Uses Canvas to draw HP bar
   * - Converts to CanvasTexture
   * - Uses Sprite material (always faces camera)
   * - Sets transparent and depth test
   *
   * Original code logic or class name before decompilation: `_buildHpBar()`
   */
  _buildHpBar() {
    // Create Canvas element
    this.hpCanvas = document.createElement('canvas');
    this.hpCanvas.width = 128;
    this.hpCanvas.height = 24;

    // Create Canvas texture
    this.hpTexture = new THREE.CanvasTexture(this.hpCanvas);
    this.hpTexture.minFilter = THREE.LinearFilter;

    // Create sprite material
    const material = new THREE.SpriteMaterial({
      map: this.hpTexture,
      transparent: true,
      depthTest: false  // Disable depth test, always display on top
    });

    // Create sprite
    this.hpSprite = new THREE.Sprite(material);
    this.hpSprite.scale.set(1.6, 0.3, 1);
    this.hpSprite.position.y = this.size + 1.2;

    // Add to scene
    this.scene.add(this.hpSprite);

    // Draw initial HP bar
    this._drawHpBar();
  }

  /**
   * Draw HP bar
   * - Draw rounded rectangle background (dark gray)
   * - Draw border (gray)
   * - Draw HP bar (color changes with HP: green > yellow > red)
   * - Draw highlight effect (semi-transparent white)
   *
   * Original code logic or class name before decompilation: `_drawHpBar()`
   */
  _drawHpBar() {
    const ctx = this.hpCanvas.getContext('2d');
    const width = this.hpCanvas.width;
    const height = this.hpCanvas.height;

    // Calculate HP ratio (0.0 ~ 1.0)
    const hpRatio = Math.max(0, this.hp / this.maxHp);

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // ========== Draw background ==========
    ctx.fillStyle = '#111111';
    this._roundRect(ctx, 2, 2, width - 4, height - 4, 4);
    ctx.fill();

    // ========== Draw border ==========
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 1;
    this._roundRect(ctx, 2, 2, width - 4, height - 4, 4);
    ctx.stroke();

    // ========== Draw HP bar ==========
    if (hpRatio > 0) {
      // Calculate HP bar width
      const barWidth = Math.max(0, (width - 8) * hpRatio);

      // Select color based on HP ratio
      let barColor;
      if (hpRatio > 0.6) {
        barColor = '#33dd55';  // Green (healthy)
      } else if (hpRatio > 0.3) {
        barColor = '#ddaa33';  // Yellow (warning)
      } else {
        barColor = '#dd3333';  // Red (danger)
      }

      // Draw HP bar
      ctx.fillStyle = barColor;
      this._roundRect(ctx, 4, 4, barWidth, height - 8, 3);
      ctx.fill();

      // Draw highlight effect (semi-transparent white on top half)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      this._roundRect(ctx, 4, 4, barWidth, (height - 8) / 2, 3);
      ctx.fill();
    }

    // Mark texture needs update
    this.hpTexture.needsUpdate = true;
  }

  /**
   * Draw rounded rectangle (helper function)
   * @param {CanvasRenderingContext2D} ctx - Canvas 2D context
   * @param {number} x - X coordinate
   * @param {number} y - Y coordinate
   * @param {number} width - Width
   * @param {number} height - Height
   * @param {number} radius - Corner radius
   *
   * Original code logic or class name before decompilation: `_roundRect(e, t, s, i, n, o)`
   */
  _roundRect(ctx, x, y, width, height, radius) {
    // Limit corner radius to no more than half the width or height
    radius = Math.min(radius, width / 2, height / 2);

    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  /**
   * Update enemy state
   * @param {number} deltaTime - Time delta (seconds)
   * @param {PathManager} pathManager - Path manager
   *
   * Original code logic or class name before decompilation: `update(e, t)`
   */
  update(deltaTime, pathManager) {
    // If dead or reached end, stop updating
    if (this.isDead || this.reachedEnd) {
      return;
    }

    // ========== Update slow effect ==========
    if (this.slowTimer > 0) {
      this.slowTimer -= deltaTime;

      // Slow duration ended, restore speed
      if (this.slowTimer <= 0) {
        this.slowFactor = 1;
      }
    }

    // ========== Calculate move distance ==========
    const moveDistance = this.speed * this.slowFactor * deltaTime;
    this.distanceTraveled += moveDistance;

    // ========== Check if reached end ==========
    const totalLength = pathManager.totalLength;

    if (this.distanceTraveled >= totalLength) {
      this.reachedEnd = true;
      return;
    }

    // ========== Update position ==========
    const position = pathManager.getPositionAtDistance(this.distanceTraveled);
    this.mesh.position.copy(position);

    // Flying enemies add flying height
    if (this.flying) {
      this.mesh.position.y += this.flyHeight;
    }

    // ========== Update facing direction ==========
    const direction = pathManager.getDirectionAtDistance(this.distanceTraveled);

    if (direction.lengthSq() > 0) {
      // Face movement direction (keep Y axis unchanged)
      this.mesh.lookAt(
        this.mesh.position.x + direction.x,
        this.mesh.position.y,
        this.mesh.position.z + direction.z
      );
    }

    // ========== Update HP bar position ==========
    this.hpSprite.position.x = this.mesh.position.x;
    this.hpSprite.position.z = this.mesh.position.z;
    this.hpSprite.position.y = (this.flying ? this.flyHeight : 0) + this.size + 1.2;
  }

  /**
   * Update HP bar display
   * Original code logic or class name before decompilation: `_updateHpBar()`
   */
  _updateHpBar() {
    this._drawHpBar();
  }

  /**
   * Take damage
   * @param {number} damage - Damage amount
   *
   * Original code logic or class name before decompilation: `takeDamage(e)`
   */
  takeDamage(damage) {
    // Deduct health points
    this.hp -= damage;

    // Check if dead
    if (this.hp <= 0) {
      this.hp = 0;
      this.isDead = true;
    }

    // Update HP bar display
    this._updateHpBar();
  }

  /**
   * Apply slow effect
   * @param {number} factor - Slow factor (0.5 = 50% speed)
   * @param {number} duration - Duration (seconds)
   *
   * Original code logic or class name before decompilation: `applySlow(e, t)`
   */
  applySlow(factor, duration) {
    // Only apply stronger slow effect
    if (factor < this.slowFactor) {
      this.slowFactor = factor;
    }

    // Take the longest duration
    this.slowTimer = Math.max(this.slowTimer, duration);
  }

  /**
   * Destroy enemy and cleanup resources
   * - Remove mesh and sprite
   * - Dispose geometry, material, texture
   *
   * Original code logic or class name before decompilation: `destroy()`
   */
  destroy() {
    // ========== Cleanup 3D mesh ==========
    if (this.mesh) {
      this.scene.remove(this.mesh);

      // Traverse and cleanup all child objects' geometry and material
      if (this.mesh.traverse) {
        this.mesh.traverse(obj => {
          if (obj.geometry) {
            obj.geometry.dispose();
          }
          if (obj.material) {
            obj.material.dispose();
          }
        });
      } else {
        // Directly cleanup geometry and material
        if (this.mesh.geometry) {
          this.mesh.geometry.dispose();
        }
        if (this.mesh.material) {
          this.mesh.material.dispose();
        }
      }
    }

    // ========== Cleanup HP bar sprite ==========
    if (this.hpSprite) {
      this.scene.remove(this.hpSprite);

      // Dispose texture
      if (this.hpTexture) {
        this.hpTexture.dispose();
      }

      // Dispose material
      if (this.hpSprite.material) {
        this.hpSprite.material.dispose();
      }
    }
  }
}
