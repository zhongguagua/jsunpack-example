/**
 * Wave Manager
 * Manages the lifecycle of game waves, including wave preparation, enemy spawn queue, HP multiplier calculation, wave state management, wave bonus distribution, and wave completion event triggering
 *
 * Original code logic or class name before decompilation: `class f` (webcrack.js:1566-1649)
 */

import { WAVES } from '../../config/WaveConfig.js';

/**
 * Wave phase enum
 * @readonly
 * @enum {string}
 */
const WAVE_PHASE = {
  /** Waiting to start */
  WAITING: 'waiting',
  /** Spawning enemies */
  SPAWNING: 'spawning',
  /** All enemies spawned, battle in progress */
  ACTIVE: 'active',
  /** Wave complete */
  COMPLETE: 'complete'
};

export class WaveManager {
  /**
   * Create wave manager
   * @param {Object} game - Game instance, includes enemyFactory, enemies, gold, eventBus and other properties
   */
  constructor(game) {
    /** Game instance reference */
    this.game = game;

    /** Current wave index (starts from 0) */
    this.currentWave = 0;

    /** Total waves */
    this.totalWaves = WAVES.length;

    /** Current wave state */
    this.phase = WAVE_PHASE.WAITING;

    /** Enemy spawn queue */
    this.spawnQueue = [];

    /** Spawn timer (seconds) */
    this.spawnTimer = 0;

    /** Remaining enemies count (including spawned and unspawned) */
    this.enemiesRemaining = 0;

    /** HP multiplier (increases with waves) */
    this.hpMultiplier = 1;

    /** Prepare the first wave queue on initialization */
    this._prepareQueue();
  }

  /**
   * Prepare the current wave's spawn queue
   * Calculate HP multiplier and build enemy spawn queue based on wave config
   * @private
   */
  _prepareQueue() {
    // Clear spawn queue
    this.spawnQueue = [];

    // Check if there are more waves
    if (this.currentWave >= WAVES.length) {
      return;
    }

    // Get current wave config
    const waveConfig = WAVES[this.currentWave];

    // Calculate HP multiplier: 15% increase per wave
    this.hpMultiplier = 1 + this.currentWave * 0.15;

    // Build enemy spawn queue
    let timeOffset = 0;
    for (const enemyGroup of waveConfig.enemies) {
      for (let i = 0; i < enemyGroup.count; i++) {
        this.spawnQueue.push({
          type: enemyGroup.type,
          time: timeOffset,
          spawned: false
        });
        timeOffset += enemyGroup.interval;
      }
    }

    // Sort by spawn time
    this.spawnQueue.sort((a, b) => a.time - b.time);

    // Initialize remaining enemies count
    this.enemiesRemaining = this.spawnQueue.length;
    this.spawnTimer = 0;
  }

  /**
   * Start next wave
   * Can only start when not in spawning or active state
   */
  startNextWave() {
    // Check current state
    if (this.phase !== WAVE_PHASE.SPAWNING && this.phase !== WAVE_PHASE.ACTIVE) {
      // Check if there are more waves
      if (!(this.currentWave >= this.totalWaves)) {
        // Set to spawning state
        this.phase = WAVE_PHASE.SPAWNING;

        // Prepare spawn queue
        this._prepareQueue();

        // Notify game of wave change
        this.game._notifyWaveChange();
      }
    }
  }

  /**
   * Update wave state
   * @param {number} deltaTime - Time delta (seconds)
   */
  update(deltaTime) {
    // Only update when not in waiting or complete state
    if (this.phase === WAVE_PHASE.WAITING || this.phase === WAVE_PHASE.COMPLETE) {
      return;
    }

    // ===== Spawning phase =====
    if (this.phase === WAVE_PHASE.SPAWNING) {
      // Accumulate spawn timer
      this.spawnTimer += deltaTime;

      // Iterate spawn queue, spawn enemies that are due
      for (const spawnInfo of this.spawnQueue) {
        if (!spawnInfo.spawned && this.spawnTimer >= spawnInfo.time) {
          // Create enemy (apply HP multiplier)
          const enemy = this.game.enemyFactory.create(spawnInfo.type, this.hpMultiplier);
          this.game.enemies.push(enemy);
          spawnInfo.spawned = true;
        }
      }

      // Check if all enemies have been spawned
      const spawnedCount = this.spawnQueue.filter(e => e.spawned).length;
      if (spawnedCount === this.spawnQueue.length) {
        // Enter active phase
        this.phase = WAVE_PHASE.ACTIVE;
      }
    }

    // ===== Active phase =====
    // Check if all enemies have been eliminated
    if (this.phase === WAVE_PHASE.ACTIVE && this.game.enemies.length === 0) {
      // Wave complete
      this.phase = WAVE_PHASE.COMPLETE;

      // Move to next wave
      this.currentWave++;

      // Distribute wave completion bonus
      const completedWave = WAVES[this.currentWave - 1];
      if (completedWave && completedWave.bonus) {
        this.game.gold += completedWave.bonus;
        this.game._notifyGoldChange();
      }

      // Trigger wave complete event
      this.game.eventBus.emit('wave:complete');

      // Check if all waves are complete
      if (this.currentWave >= this.totalWaves) {
        this.game.eventBus.emit('wave:allComplete');
      }
    }

    // Update remaining enemies count (including on-field and unspawned)
    this.enemiesRemaining = this.game.enemies.length +
                           this.spawnQueue.filter(e => !e.spawned).length;
  }

  /**
   * Reset wave manager to initial state
   */
  reset() {
    this.currentWave = 0;
    this.phase = WAVE_PHASE.WAITING;
    this.spawnQueue = [];
    this.spawnTimer = 0;
    this.enemiesRemaining = 0;
    this.hpMultiplier = 1;
  }
}
