/**
 * 波次管理器
 * 管理游戏波次的生命周期，包括波次准备、敌人生成队列、HP倍率计算、波次状态管理、波次奖励发放和波次完成事件触发
 *
 * 逆向前原代码逻辑命名或类命名: `class f` (webcrack.js:1566-1649)
 */

import { WAVES } from '../../config/WaveConfig.js';

/**
 * 波次状态枚举
 * @readonly
 * @enum {string}
 */
const WAVE_PHASE = {
  /** 等待开始 */
  WAITING: 'waiting',
  /** 正在生成敌人 */
  SPAWNING: 'spawning',
  /** 敌人已全部生成，正在战斗 */
  ACTIVE: 'active',
  /** 波次完成 */
  COMPLETE: 'complete'
};

export class WaveManager {
  /**
   * 创建波次管理器
   * @param {Object} game - 游戏实例，包含 enemyFactory、enemies、gold、eventBus 等属性
   */
  constructor(game) {
    /** 游戏实例引用 */
    this.game = game;

    /** 当前波次索引（从0开始） */
    this.currentWave = 0;

    /** 总波次数 */
    this.totalWaves = WAVES.length;

    /** 当前波次状态 */
    this.phase = WAVE_PHASE.WAITING;

    /** 敌人生成队列 */
    this.spawnQueue = [];

    /** 生成计时器（秒） */
    this.spawnTimer = 0;

    /** 剩余敌人数量（包括已生成和未生成的） */
    this.enemiesRemaining = 0;

    /** HP倍率（随波次增加） */
    this.hpMultiplier = 1;

    /** 初始化时准备第一波次的队列 */
    this._prepareQueue();
  }

  /**
   * 准备当前波次的生成队列
   * 计算HP倍率，根据波次配置构建敌人生成队列
   * @private
   */
  _prepareQueue() {
    // 清空生成队列
    this.spawnQueue = [];

    // 检查是否还有波次
    if (this.currentWave >= WAVES.length) {
      return;
    }

    // 获取当前波次配置
    const waveConfig = WAVES[this.currentWave];

    // 计算 HP 倍率：每波次增加 15%
    this.hpMultiplier = 1 + this.currentWave * 0.15;

    // 构建敌人生成队列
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

    // 按生成时间排序
    this.spawnQueue.sort((a, b) => a.time - b.time);

    // 初始化剩余敌人数量
    this.enemiesRemaining = this.spawnQueue.length;
    this.spawnTimer = 0;
  }

  /**
   * 开始下一波次
   * 只有在非生成和非活动状态下才能开始
   */
  startNextWave() {
    // 检查当前状态
    if (this.phase !== WAVE_PHASE.SPAWNING && this.phase !== WAVE_PHASE.ACTIVE) {
      // 检查是否还有波次
      if (!(this.currentWave >= this.totalWaves)) {
        // 设置为生成状态
        this.phase = WAVE_PHASE.SPAWNING;

        // 准备生成队列
        this._prepareQueue();

        // 通知游戏波次变更
        this.game._notifyWaveChange();
      }
    }
  }

  /**
   * 更新波次状态
   * @param {number} deltaTime - 时间增量（秒）
   */
  update(deltaTime) {
    // 只有在非等待和非完成状态下才更新
    if (this.phase === WAVE_PHASE.WAITING || this.phase === WAVE_PHASE.COMPLETE) {
      return;
    }

    // ===== 生成阶段 =====
    if (this.phase === WAVE_PHASE.SPAWNING) {
      // 累加生成计时器
      this.spawnTimer += deltaTime;

      // 遍历生成队列，生成到期的敌人
      for (const spawnInfo of this.spawnQueue) {
        if (!spawnInfo.spawned && this.spawnTimer >= spawnInfo.time) {
          // 创建敌人（应用HP倍率）
          const enemy = this.game.enemyFactory.create(spawnInfo.type, this.hpMultiplier);
          this.game.enemies.push(enemy);
          spawnInfo.spawned = true;
        }
      }

      // 检查是否所有敌人都已生成
      const spawnedCount = this.spawnQueue.filter(e => e.spawned).length;
      if (spawnedCount === this.spawnQueue.length) {
        // 进入活动阶段
        this.phase = WAVE_PHASE.ACTIVE;
      }
    }

    // ===== 活动阶段 =====
    // 检查所有敌人是否被消灭
    if (this.phase === WAVE_PHASE.ACTIVE && this.game.enemies.length === 0) {
      // 波次完成
      this.phase = WAVE_PHASE.COMPLETE;

      // 进入下一波
      this.currentWave++;

      // 发放波次完成奖励
      const completedWave = WAVES[this.currentWave - 1];
      if (completedWave && completedWave.bonus) {
        this.game.gold += completedWave.bonus;
        this.game._notifyGoldChange();
      }

      // 触发波次完成事件
      this.game.eventBus.emit('wave:complete');

      // 检查是否所有波次都完成
      if (this.currentWave >= this.totalWaves) {
        this.game.eventBus.emit('wave:allComplete');
      }
    }

    // 更新剩余敌人数量（包括场上的和未生成的）
    this.enemiesRemaining = this.game.enemies.length +
                           this.spawnQueue.filter(e => !e.spawned).length;
  }

  /**
   * 重置波次管理器到初始状态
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
