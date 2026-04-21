import GameConstants from './GameConstants.js';
import EventBus from './EventBus.js';
import SceneManager from './SceneManager.js';
import InputController from './InputController.js';
import MapManager from './managers/MapManager.js';
import TowerFactory from '../factories/TowerFactory.js';
import EnemyFactory from '../factories/EnemyFactory.js';
import EffectManager from './managers/EffectManager.js';
import WaveManager from './managers/WaveManager.js';

/**
 * Game Main Controller - Responsible for the entire game's lifecycle management and core logic
 *
 * Responsibilities:
 * - Game lifecycle management (initialize, start, pause, resume, destroy)
 * - Game state machine control (READY/PLAYING/PAUSED/GAMEOVER/VICTORY)
 * - Entity management (towers, enemies, projectiles)
 * - Input handling (mouse click, hover, right click)
 * - Tower management (place, upgrade, sell)
 * - Projectile hit handling (splash/slow/chain)
 * - Event bus communication
 * - UI callback notifications
 * - Wave management
 * - Victory/defeat determination
 *
 * Original code logic or class name before decompilation: `class j`
 */
export default class Game {
  /**
   * Constructor
   * @param {HTMLElement} container - DOM container element
   */
  constructor(container) {
    this.container = container;

    // Game state
    this.state = GameConstants.GAME_STATE.READY;

    // Event bus
    this.eventBus = new EventBus();

    // Player resources
    this.gold = GameConstants.PLAYER.INITIAL_GOLD;  // Initial gold
    this.lives = GameConstants.PLAYER.INITIAL_LIVES;  // Initial lives
    this.score = 0;  // Score

    // Entity arrays
    this.towers = [];       // Tower array
    this.enemies = [];      // Enemy array
    this.projectiles = [];  // Projectile array

    // Subsystems (will be initialized in _init)
    this.renderer = null;       // Scene manager
    this.input = null;          // Input controller
    this.gameMap = null;        // Map manager
    this.waveManager = null;    // Wave manager
    this.effectManager = null;  // Effect manager
    this.towerFactory = null;   // Tower factory
    this.enemyFactory = null;   // Enemy factory

    // Game loop
    this.animationId = null;   // requestAnimationFrame ID
    this.lastTime = 0;         // Previous frame time
    this.elapsedTime = 0;      // Total game time

    // Tower selection state
    this.selectedTowerType = null;  // Currently selected tower type
    this.selectedTower = null;      // Currently selected tower instance
    this.placingTower = false;      // Whether currently placing a tower

    // UI callback functions
    this.onStateChange = null;  // State change callback
    this.onGoldChange = null;   // Gold change callback
    this.onLivesChange = null;  // Lives change callback
    this.onScoreChange = null;  // Score change callback
    this.onWaveChange = null;   // Wave change callback
    this.onTowerSelect = null;  // Tower select callback

    // Initialize game
    this._init();
  }

  /**
   * Initialize game
   * Create all subsystem managers
   *
   * Original code logic or class name before decompilation: `_init`
   * @private
   */
  _init() {
    // Create scene manager
    this.renderer = new SceneManager(this.container);

    // Create input controller
    this.input = new InputController(this.renderer, this.container);

    // Create map manager
    this.gameMap = new MapManager(this.renderer.scene);

    // Create tower factory
    this.towerFactory = new TowerFactory(this.renderer.scene);

    // Create enemy factory
    this.enemyFactory = new EnemyFactory(this.renderer.scene);

    // Create effect manager
    this.effectManager = new EffectManager(this.renderer.scene);

    // Create wave manager
    this.waveManager = new WaveManager(this);

    // Setup input handlers
    this._setupInputHandlers();

    // Setup event handlers
    this._setupEventHandlers();
  }

  /**
   * Setup input handlers
   * Bind mouse click, hover, right-click and other events
   *
   * Original code logic or class name before decompilation: `_setupInputHandlers`
   * @private
   */
  _setupInputHandlers() {
    // Mouse click cell event
    this.input.onCellClick = (col, row) => {
      if (this.state === GameConstants.GAME_STATE.PLAYING) {
        if (this.placingTower && this.selectedTowerType) {
          // Placing tower -> place tower
          this._placeTower(col, row);
        } else {
          // Not placing tower -> select tower
          this._selectTowerAt(col, row);
        }
      }
    };

    // Mouse hover cell event
    this.input.onCellHover = (col, row) => {
      if (this.state === GameConstants.GAME_STATE.PLAYING) {
        // Highlight cell
        this.gameMap.highlightCell(col, row);
      }
    };

    // Right click event
    this.input.onRightClick = () => {
      // Cancel placement
      this._cancelPlacement();
    };

    // Background click event
    this.input.onBackgroundClick = () => {
      if (!this.placingTower) {
        // Deselect tower
        this._deselectTower();
      }
    };
  }

  /**
   * Setup event handlers
   * Listen to game events on the event bus
   *
   * Original code logic or class name before decompilation: `_setupEventHandlers`
   * @private
   */
  _setupEventHandlers() {
    // Enemy reached base event
    this.eventBus.on('enemy:reachedBase', () => {
      this.lives -= 1;  // Deduct life
      this._notifyLivesChange();

      // Check game over
      if (this.lives <= 0) {
        this.lives = 0;
        this._gameOver();
      }
    });

    // Enemy killed event
    this.eventBus.on('enemy:killed', (enemy) => {
      // Gain gold and score
      this.gold += enemy.reward;
      this.score += enemy.reward * 2;
      this._notifyGoldChange();
      this._notifyScoreChange();
    });

    // Wave complete event
    this.eventBus.on('wave:complete', () => {
      // Wave completion bonus gold
      this.gold += 20 + this.waveManager.currentWave * 5;
      this._notifyGoldChange();
      this._notifyWaveChange();
    });

    // All waves complete event
    this.eventBus.on('wave:allComplete', () => {
      // Game victory
      this._victory();
    });
  }

  /**
   * Start game
   * Reset game state and start game loop
   *
   * Original code logic or class name before decompilation: `start`
   */
  start() {
    // Reset game state
    this._reset();

    // Set to playing state
    this.state = GameConstants.GAME_STATE.PLAYING;

    // Record start time
    this.lastTime = performance.now();

    // Notify UI
    this._notifyStateChange();
    this._notifyGoldChange();
    this._notifyLivesChange();
    this._notifyScoreChange();
    this._notifyWaveChange();

    // Start game loop
    this._gameLoop();

    // Start first wave
    this.startNextWave();
  }

  /**
   * Pause game
   * Stop game loop, start idle render
   *
   * Original code logic or class name before decompilation: `pause`
   */
  pause() {
    // Set to paused state
    this.state = GameConstants.GAME_STATE.PAUSED;

    // Cancel animation frame
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }

    // Start idle render (reduce performance cost)
    this.renderer._idleRenderActive = true;
    this.renderer._idleRender();

    // Notify UI
    this._notifyStateChange();
  }

  /**
   * Resume game
   * Resume from paused state to playing state
   *
   * Original code logic or class name before decompilation: `resume`
   */
  resume() {
    // Set to playing state
    this.state = GameConstants.GAME_STATE.PLAYING;

    // Record resume time
    this.lastTime = performance.now();

    // Notify UI
    this._notifyStateChange();

    // Restart game loop
    this._gameLoop();
  }

  /**
   * Reset game state
   * Clear all entities and resources, restore to initial state
   *
   * Original code logic or class name before decompilation: `_reset`
   * @private
   */
  _reset() {
    // Reset player resources
    this.gold = GameConstants.PLAYER.INITIAL_GOLD;
    this.lives = GameConstants.PLAYER.INITIAL_LIVES;
    this.score = 0;
    this.elapsedTime = 0;

    // Reset tower selection state
    this.selectedTowerType = null;
    this.selectedTower = null;
    this.placingTower = false;

    // Clear all towers
    this.towers.forEach(tower => tower.destroy());
    this.towers = [];

    // Clear all enemies
    this.enemies.forEach(enemy => enemy.destroy());
    this.enemies = [];

    // Clear all projectiles
    this.projectiles.forEach(projectile => projectile.destroy());
    this.projectiles = [];

    // Clear all effects
    this.effectManager.clear();

    // Reset map
    this.gameMap.reset();

    // Reset wave manager
    this.waveManager.reset();
  }

  /**
   * Destroy game
   * Clear all resources and event listeners
   *
   * Original code logic or class name before decompilation: `destroy`
   */
  destroy() {
    // Cancel animation frame
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }

    // Reset game state
    this._reset();

    // Destroy input controller
    this.input.destroy();

    // Destroy renderer
    this.renderer.destroy();

    // Clear event bus
    this.eventBus.clear();
  }

  /**
   * Select tower type
   * Player selects tower type to place
   *
   * Original code logic or class name before decompilation: `selectTowerType`
   * @param {string} towerType - Tower type (arrow/cannon/ice/lightning/sniper)
   */
  selectTowerType(towerType) {
    // Get tower stats
    const towerStats = this._getTowerStats(towerType);

    if (towerStats) {
      // Set selected tower type
      this.selectedTowerType = towerType;
      this.placingTower = true;
      this.selectedTower = null;

      // Show placement range
      this.gameMap.showPlacementRange(towerType);
    }
  }

  /**
   * Place tower
   * Place tower at specified cell
   *
   * Original code logic or class name before decompilation: `_placeTower`
   * @param {number} col - Column index
   * @param {number} row - Row index
   * @private
   */
  _placeTower(col, row) {
    // Check if tower type is selected
    if (!this.selectedTowerType) {
      return;
    }

    // Check if can build
    if (!this.gameMap.canBuild(col, row)) {
      return;
    }

    // Get tower stats
    const towerStats = this._getTowerStats(this.selectedTowerType);
    const cost = towerStats.cost[0];  // Level 1 tower cost

    // Check if gold is sufficient
    if (this.gold < cost) {
      return;
    }

    // Deduct gold
    this.gold -= cost;
    this._notifyGoldChange();

    // Create tower
    const tower = this.towerFactory.create(this.selectedTowerType, col, row);

    // Add to tower array
    this.towers.push(tower);

    // Place tower on map
    this.gameMap.placeTower(col, row, tower);

    // Hide range circle, re-show placement range
    this.gameMap.hideRangeCircle();
    this.gameMap.showPlacementRange(this.selectedTowerType);
  }

  /**
   * Upgrade tower
   * Upgrade the specified tower
   *
   * Original code logic or class name before decompilation: `upgradeTower`
   * @param {Tower} tower - Tower to upgrade
   */
  upgradeTower(tower) {
    // Check if tower exists
    if (!tower) {
      return;
    }

    // Check if max level reached
    const towerStats = this._getTowerStats(tower.type);
    if (tower.level >= towerStats.cost.length) {
      return;
    }

    // Get upgrade cost
    const cost = towerStats.cost[tower.level];

    // Check if gold is sufficient
    if (this.gold < cost) {
      return;
    }

    // Deduct gold
    this.gold -= cost;
    this._notifyGoldChange();

    // Upgrade tower
    tower.upgrade();
  }

  /**
   * Sell tower
   * Sell the specified tower, refund 60% of total invested cost
   *
   * Original code logic or class name before decompilation: `sellTower`
   * @param {Tower} tower - Tower to sell
   */
  sellTower(tower) {
    // Check if tower exists
    if (!tower) {
      return;
    }

    // Get tower stats
    const towerStats = this._getTowerStats(tower.type);

    // Calculate total invested cost (sum of all level costs)
    let totalCost = 0;
    for (let i = 0; i <= tower.level; i++) {
      totalCost += towerStats.cost[i];
    }

    // Refund 60% gold
    const refund = Math.floor(totalCost * 0.6);
    this.gold += refund;
    this._notifyGoldChange();

    // Remove tower from map
    this.gameMap.removeTower(tower.gridCol, tower.gridRow);

    // Remove from tower array
    const index = this.towers.indexOf(tower);
    if (index !== -1) {
      this.towers.splice(index, 1);
    }

    // Destroy tower
    tower.destroy();

    // Deselect
    this._deselectTower();
  }

  /**
   * Select tower at specified position
   *
   * Original code logic or class name before decompilation: `_selectTowerAt`
   * @param {number} col - Column index
   * @param {number} row - Row index
   * @private
   */
  _selectTowerAt(col, row) {
    // Get tower at specified position
    const tower = this.gameMap.getTowerAt(col, row);

    if (tower) {
      // Select tower
      this.selectedTower = tower;
      this.placingTower = false;
      this.selectedTowerType = null;

      // Show tower attack range
      this.gameMap.showTowerRange(tower);

      // Notify UI
      if (this.onTowerSelect) {
        this.onTowerSelect(tower);
      }
    } else {
      // Deselect
      this._deselectTower();
    }
  }

  /**
   * Deselect tower
   *
   * Original code logic or class name before decompilation: `_deselectTower`
   * @private
   */
  _deselectTower() {
    this.selectedTower = null;

    // Hide range circle
    this.gameMap.hideRangeCircle();

    // Notify UI
    if (this.onTowerSelect) {
      this.onTowerSelect(null);
    }
  }

  /**
   * Cancel tower placement
   *
   * Original code logic or class name before decompilation: `_cancelPlacement`
   * @private
   */
  _cancelPlacement() {
    this.placingTower = false;
    this.selectedTowerType = null;

    // Hide range circle
    this.gameMap.hideRangeCircle();
  }

  /**
   * Get tower stats
   *
   * Original code logic or class name before decompilation: `_getTowerStats`
   * @param {string} towerType - Tower type
   * @returns {Object} Tower stats object
   * @private
   */
  _getTowerStats(towerType) {
    // Get tower stats from GameConstants module
    const { TOWER_STATS } = GameConstants;
    return TOWER_STATS[towerType];
  }

  /**
   * Game main loop
   * Driven by requestAnimationFrame, update game state each frame
   *
   * Original code logic or class name before decompilation: `_gameLoop`
   * @private
   */
  _gameLoop() {
    // Check game state
    if (this.state !== GameConstants.GAME_STATE.PLAYING) {
      return;
    }

    // Request next frame
    this.animationId = requestAnimationFrame(() => this._gameLoop());

    // Calculate delta time (cap at max 0.05 seconds, prevent physics jumping from lag)
    const currentTime = performance.now();
    const deltaTime = Math.min((currentTime - this.lastTime) / 1000, 0.05);
    this.lastTime = currentTime;

    // Accumulate game time
    this.elapsedTime += deltaTime;

    // Update game state
    this._update(deltaTime);

    // Render scene
    this.renderer.render();
  }

  /**
   * Update game state
   * Update all entities and managers each frame
   *
   * Original code logic or class name before decompilation: `_update`
   * @param {number} deltaTime - Delta time (seconds)
   * @private
   */
  _update(deltaTime) {
    // Update map
    this.gameMap.update(deltaTime);

    // Update atmosphere effects
    this.renderer.updateAtmosphere(deltaTime);

    // Update wave manager
    this.waveManager.update(deltaTime);

    // Update all enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      enemy.update(deltaTime, this.gameMap.path);

      // Check if enemy reached end
      if (enemy.reachedEnd) {
        this.enemies.splice(i, 1);
        enemy.destroy();
        this.eventBus.emit('enemy:reachedBase', enemy);
      }
      // Check if enemy is dead
      else if (enemy.isDead) {
        this.enemies.splice(i, 1);
        this.effectManager.createDeathEffect(enemy);
        this.eventBus.emit('enemy:killed', enemy);
        enemy.destroy();
      }
    }

    // Update all towers (towers create projectiles)
    this.towers.forEach(tower => {
      const projectile = tower.update(deltaTime, this.enemies);
      if (projectile) {
        this.projectiles.push(projectile);
      }
    });

    // Update all projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const projectile = this.projectiles[i];
      const hit = projectile.update(deltaTime);

      // Check if projectile hit
      if (hit) {
        this._handleProjectileHit(projectile);
        this.projectiles.splice(i, 1);
        projectile.destroy();
      }
      // Check if projectile expired
      else if (projectile.expired) {
        this.projectiles.splice(i, 1);
        projectile.destroy();
      }
    }

    // Update all effects
    this.effectManager.update(deltaTime);
  }

  /**
   * Handle projectile hit
   * Apply different damage effects based on projectile type
   *
   * Supported damage types:
   * - arrow: Single target damage
   * - cannon: Splash damage (distance falloff)
   * - ice: Single target damage + slow effect
   * - lightning: Chain damage (damage decay)
   * - sniper: High single target damage
   *
   * Original code logic or class name before decompilation: `_handleProjectileHit`
   * @param {Projectile} projectile - Hit projectile
   * @private
   */
  _handleProjectileHit(projectile) {
    const { damage, type, tower } = projectile;

    // ========== Cannon Tower splash damage ==========
    if (type === 'cannon') {
      // Get splash radius
      const splashRadius = tower.getSplashRadius();

      // Create explosion effect
      this.effectManager.createExplosion(projectile.position, splashRadius);

      // Deal damage to all enemies in range (distance falloff)
      this.enemies.forEach(enemy => {
        const distance = projectile.position.distanceTo(enemy.mesh.position);
        if (distance <= splashRadius) {
          // Distance falloff: 1 - distance/radius * 0.5
          const damageMultiplier = 1 - distance / splashRadius * 0.5;
          enemy.takeDamage(damage * damageMultiplier);
        }
      });
    }
    // ========== Ice Tower slow ==========
    else if (type === 'ice') {
      // Deal damage and apply slow effect
      if (projectile.target && !projectile.target.isDead) {
        projectile.target.takeDamage(damage);
        projectile.target.applySlow(tower.getSlowFactor(), tower.getSlowDuration());
      }
    }
    // ========== Lightning Tower chain ==========
    else if (type === 'lightning') {
      // Get chain count
      const chainCount = tower.getChainCount();
      const damageDecay = 0.7;  // Damage decay factor

      // Find chain targets
      const chainTargets = this._findChainTargets(projectile.target, chainCount, tower.range);

      // Deal full damage to first target
      let currentDamage = damage;
      if (projectile.target && !projectile.target.isDead) {
        projectile.target.takeDamage(currentDamage);
      }

      // Deal decaying damage to chain targets
      for (let i = 0; i < chainTargets.length; i++) {
        currentDamage *= damageDecay;  // Damage decay
        if (!chainTargets[i].isDead) {
          chainTargets[i].takeDamage(currentDamage);

          // Create lightning effect (from previous target to current target)
          const prevPosition = i === 0
            ? projectile.target.mesh.position
            : chainTargets[i - 1].mesh.position;
          this.effectManager.createLightningBolt(prevPosition, chainTargets[i].mesh.position);
        }
      }
    }
    // ========== Other towers (Arrow Tower, Sniper Tower) - single target damage ==========
    else if (projectile.target && !projectile.target.isDead) {
      projectile.target.takeDamage(damage);
    }

    // Create hit effect
    this.effectManager.createHitEffect(projectile.position, type);
  }

  /**
   * Find lightning chain targets
   * Start from initial target, recursively find nearest enemies as chain targets
   *
   * Original code logic or class name before decompilation: `_findChainTargets`
   * @param {Enemy} startTarget - Start target
   * @param {number} chainCount - Chain count
   * @param {number} range - Chain range
   * @returns {Enemy[]} Chain target array
   * @private
   */
  _findChainTargets(startTarget, chainCount, range) {
    const targets = [];
    let currentTarget = startTarget;

    // Recursively find chain targets
    for (let i = 0; i < chainCount; i++) {
      let nearestEnemy = null;
      let nearestDistance = Infinity;

      // Find nearest enemy
      this.enemies.forEach(enemy => {
        // Skip start target, already selected targets, dead targets
        if (enemy === startTarget || targets.includes(enemy) || enemy.isDead) {
          return;
        }

        // Calculate distance
        const distance = currentTarget.mesh.position.distanceTo(enemy.mesh.position);

        // Check if in range and nearest
        if (distance < nearestDistance && distance <= range) {
          nearestDistance = distance;
          nearestEnemy = enemy;
        }
      });

      // Exit loop if no target found
      if (!nearestEnemy) {
        break;
      }

      // Add to target array
      targets.push(nearestEnemy);

      // Update current target
      currentTarget = nearestEnemy;
    }

    return targets;
  }

  /**
   * Game over
   * Player lives depleted, game lost
   *
   * Original code logic or class name before decompilation: `_gameOver`
   * @private
   */
  _gameOver() {
    // Set to game over state
    this.state = GameConstants.GAME_STATE.GAMEOVER;

    // Cancel animation frame
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }

    // Notify UI
    this._notifyStateChange();

    // Start idle render
    this.renderer._idleRenderActive = true;
    this.renderer._idleRender();
  }

  /**
   * Game victory
   * All waves completed, game won
   *
   * Original code logic or class name before decompilation: `_victory`
   * @private
   */
  _victory() {
    // Set to victory state
    this.state = GameConstants.GAME_STATE.VICTORY;

    // Cancel animation frame
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }

    // Notify UI
    this._notifyStateChange();

    // Start idle render
    this.renderer._idleRenderActive = true;
    this.renderer._idleRender();
  }

  /**
   * Start next wave of enemies
   *
   * Original code logic or class name before decompilation: `startNextWave`
   */
  startNextWave() {
    // Check game state
    if (this.state === GameConstants.GAME_STATE.PLAYING) {
      // Start next wave
      this.waveManager.startNextWave();

      // Notify UI
      this._notifyWaveChange();
    }
  }

  /**
   * Notify state change
   *
   * Original code logic or class name before decompilation: `_notifyStateChange`
   * @private
   */
  _notifyStateChange() {
    if (this.onStateChange) {
      this.onStateChange(this.state);
    }
  }

  /**
   * Notify gold change
   *
   * Original code logic or class name before decompilation: `_notifyGoldChange`
   * @private
   */
  _notifyGoldChange() {
    if (this.onGoldChange) {
      this.onGoldChange(this.gold);
    }
  }

  /**
   * Notify lives change
   *
   * Original code logic or class name before decompilation: `_notifyLivesChange`
   * @private
   */
  _notifyLivesChange() {
    if (this.onLivesChange) {
      this.onLivesChange(this.lives);
    }
  }

  /**
   * Notify score change
   *
   * Original code logic or class name before decompilation: `_notifyScoreChange`
   * @private
   */
  _notifyScoreChange() {
    if (this.onScoreChange) {
      this.onScoreChange(this.score);
    }
  }

  /**
   * Notify wave change
   *
   * Original code logic or class name before decompilation: `_notifyWaveChange`
   * @private
   */
  _notifyWaveChange() {
    if (this.onWaveChange) {
      this.onWaveChange({
        current: this.waveManager.currentWave,
        total: this.waveManager.totalWaves,
        enemiesRemaining: this.waveManager.enemiesRemaining,
        phase: this.waveManager.phase
      });
    }
  }
}
