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
 * 游戏主控制器 - 负责整个游戏的生命周期管理和核心逻辑
 *
 * 职责:
 * - 游戏生命周期管理 (初始化、开始、暂停、恢复、销毁)
 * - 游戏状态机控制 (READY/PLAYING/PAUSED/GAMEOVER/VICTORY)
 * - 实体管理 (塔、敌人、投射物)
 * - 输入处理 (鼠标点击、悬停、右键)
 * - 塔的管理 (放置、升级、出售)
 * - 投射物命中处理 (溅射/减速/连锁)
 * - 事件总线通信
 * - UI 回调通知
 * - 波次管理
 * - 游戏胜利/失败判定
 *
 * 逆向前原代码逻辑命名或类命名: `class j`
 */
export default class Game {
  /**
   * 构造函数
   * @param {HTMLElement} container - DOM 容器元素
   */
  constructor(container) {
    this.container = container;

    // 游戏状态
    this.state = GameConstants.GAME_STATE.READY;

    // 事件总线
    this.eventBus = new EventBus();

    // 玩家资源
    this.gold = GameConstants.PLAYER.INITIAL_GOLD;  // 初始金币
    this.lives = GameConstants.PLAYER.INITIAL_LIVES;  // 初始生命值
    this.score = 0;  // 分数

    // 实体数组
    this.towers = [];       // 塔数组
    this.enemies = [];      // 敌人数组
    this.projectiles = [];  // 投射物数组

    // 子系统 (将在 _init 中初始化)
    this.renderer = null;       // 场景管理器
    this.input = null;          // 输入控制器
    this.gameMap = null;        // 地图管理器
    this.waveManager = null;    // 波次管理器
    this.effectManager = null;  // 特效管理器
    this.towerFactory = null;   // 塔工厂
    this.enemyFactory = null;   // 敌人工厂

    // 游戏循环
    this.animationId = null;   // requestAnimationFrame ID
    this.lastTime = 0;         // 上一帧时间
    this.elapsedTime = 0;      // 总游戏时间

    // 塔的选择状态
    this.selectedTowerType = null;  // 当前选择的塔类型
    this.selectedTower = null;      // 当前选择的塔实例
    this.placingTower = false;      // 是否正在放置塔

    // UI 回调函数
    this.onStateChange = null;  // 状态变化回调
    this.onGoldChange = null;   // 金币变化回调
    this.onLivesChange = null;  // 生命变化回调
    this.onScoreChange = null;  // 分数变化回调
    this.onWaveChange = null;   // 波次变化回调
    this.onTowerSelect = null;  // 塔选择回调

    // 初始化游戏
    this._init();
  }

  /**
   * 初始化游戏
   * 创建所有子系统管理器
   *
   * 逆向前原代码逻辑命名或类命名: `_init`
   * @private
   */
  _init() {
    // 创建场景管理器
    this.renderer = new SceneManager(this.container);

    // 创建输入控制器
    this.input = new InputController(this.renderer, this.container);

    // 创建地图管理器
    this.gameMap = new MapManager(this.renderer.scene);

    // 创建塔工厂
    this.towerFactory = new TowerFactory(this.renderer.scene);

    // 创建敌人工厂
    this.enemyFactory = new EnemyFactory(this.renderer.scene);

    // 创建特效管理器
    this.effectManager = new EffectManager(this.renderer.scene);

    // 创建波次管理器
    this.waveManager = new WaveManager(this);

    // 设置输入处理
    this._setupInputHandlers();

    // 设置事件处理
    this._setupEventHandlers();
  }

  /**
   * 设置输入处理
   * 绑定鼠标点击、悬停、右键等事件
   *
   * 逆向前原代码逻辑命名或类命名: `_setupInputHandlers`
   * @private
   */
  _setupInputHandlers() {
    // 鼠标点击格子事件
    this.input.onCellClick = (col, row) => {
      if (this.state === GameConstants.GAME_STATE.PLAYING) {
        if (this.placingTower && this.selectedTowerType) {
          // 正在放置塔 -> 放置塔
          this._placeTower(col, row);
        } else {
          // 未在放置塔 -> 选择塔
          this._selectTowerAt(col, row);
        }
      }
    };

    // 鼠标悬停格子事件
    this.input.onCellHover = (col, row) => {
      if (this.state === GameConstants.GAME_STATE.PLAYING) {
        // 高亮格子
        this.gameMap.highlightCell(col, row);
      }
    };

    // 右键点击事件
    this.input.onRightClick = () => {
      // 取消放置
      this._cancelPlacement();
    };

    // 背景点击事件
    this.input.onBackgroundClick = () => {
      if (!this.placingTower) {
        // 取消选择塔
        this._deselectTower();
      }
    };
  }

  /**
   * 设置事件处理
   * 监听事件总线的游戏事件
   *
   * 逆向前原代码逻辑命名或类命名: `_setupEventHandlers`
   * @private
   */
  _setupEventHandlers() {
    // 敌人到达基地事件
    this.eventBus.on('enemy:reachedBase', () => {
      this.lives -= 1;  // 扣除生命值
      this._notifyLivesChange();

      // 检查游戏失败
      if (this.lives <= 0) {
        this.lives = 0;
        this._gameOver();
      }
    });

    // 敌人被击杀事件
    this.eventBus.on('enemy:killed', (enemy) => {
      // 获得金币和分数
      this.gold += enemy.reward;
      this.score += enemy.reward * 2;
      this._notifyGoldChange();
      this._notifyScoreChange();
    });

    // 波次完成事件
    this.eventBus.on('wave:complete', () => {
      // 波次完成奖励金币
      this.gold += 20 + this.waveManager.currentWave * 5;
      this._notifyGoldChange();
      this._notifyWaveChange();
    });

    // 所有波次完成事件
    this.eventBus.on('wave:allComplete', () => {
      // 游戏胜利
      this._victory();
    });
  }

  /**
   * 开始游戏
   * 重置游戏状态并启动游戏循环
   *
   * 逆向前原代码逻辑命名或类命名: `start`
   */
  start() {
    // 重置游戏状态
    this._reset();

    // 设置为游戏进行中状态
    this.state = GameConstants.GAME_STATE.PLAYING;

    // 记录开始时间
    this.lastTime = performance.now();

    // 通知 UI
    this._notifyStateChange();
    this._notifyGoldChange();
    this._notifyLivesChange();
    this._notifyScoreChange();
    this._notifyWaveChange();

    // 启动游戏循环
    this._gameLoop();

    // 开始第一波
    this.startNextWave();
  }

  /**
   * 暂停游戏
   * 停止游戏循环,启动空闲渲染
   *
   * 逆向前原代码逻辑命名或类命名: `pause`
   */
  pause() {
    // 设置为暂停状态
    this.state = GameConstants.GAME_STATE.PAUSED;

    // 取消动画帧
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }

    // 启动空闲渲染 (降低性能消耗)
    this.renderer._idleRenderActive = true;
    this.renderer._idleRender();

    // 通知 UI
    this._notifyStateChange();
  }

  /**
   * 恢复游戏
   * 从暂停状态恢复到游戏进行中状态
   *
   * 逆向前原代码逻辑命名或类命名: `resume`
   */
  resume() {
    // 设置为游戏进行中状态
    this.state = GameConstants.GAME_STATE.PLAYING;

    // 记录恢复时间
    this.lastTime = performance.now();

    // 通知 UI
    this._notifyStateChange();

    // 重新启动游戏循环
    this._gameLoop();
  }

  /**
   * 重置游戏状态
   * 清理所有实体和资源,恢复到初始状态
   *
   * 逆向前原代码逻辑命名或类命名: `_reset`
   * @private
   */
  _reset() {
    // 重置玩家资源
    this.gold = GameConstants.PLAYER.INITIAL_GOLD;
    this.lives = GameConstants.PLAYER.INITIAL_LIVES;
    this.score = 0;
    this.elapsedTime = 0;

    // 重置塔的选择状态
    this.selectedTowerType = null;
    this.selectedTower = null;
    this.placingTower = false;

    // 清理所有塔
    this.towers.forEach(tower => tower.destroy());
    this.towers = [];

    // 清理所有敌人
    this.enemies.forEach(enemy => enemy.destroy());
    this.enemies = [];

    // 清理所有投射物
    this.projectiles.forEach(projectile => projectile.destroy());
    this.projectiles = [];

    // 清理所有特效
    this.effectManager.clear();

    // 重置地图
    this.gameMap.reset();

    // 重置波次管理器
    this.waveManager.reset();
  }

  /**
   * 销毁游戏
   * 清理所有资源和事件监听
   *
   * 逆向前原代码逻辑命名或类命名: `destroy`
   */
  destroy() {
    // 取消动画帧
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }

    // 重置游戏状态
    this._reset();

    // 销毁输入控制器
    this.input.destroy();

    // 销毁渲染器
    this.renderer.destroy();

    // 清空事件总线
    this.eventBus.clear();
  }

  /**
   * 选择塔类型
   * 玩家选择要放置的塔类型
   *
   * 逆向前原代码逻辑命名或类命名: `selectTowerType`
   * @param {string} towerType - 塔类型 (arrow/cannon/ice/lightning/sniper)
   */
  selectTowerType(towerType) {
    // 获取塔属性
    const towerStats = this._getTowerStats(towerType);

    if (towerStats) {
      // 设置选择的塔类型
      this.selectedTowerType = towerType;
      this.placingTower = true;
      this.selectedTower = null;

      // 显示放置范围
      this.gameMap.showPlacementRange(towerType);
    }
  }

  /**
   * 放置塔
   * 在指定格子放置塔
   *
   * 逆向前原代码逻辑命名或类命名: `_placeTower`
   * @param {number} col - 列索引
   * @param {number} row - 行索引
   * @private
   */
  _placeTower(col, row) {
    // 检查是否选择了塔类型
    if (!this.selectedTowerType) {
      return;
    }

    // 检查是否可以建造
    if (!this.gameMap.canBuild(col, row)) {
      return;
    }

    // 获取塔属性
    const towerStats = this._getTowerStats(this.selectedTowerType);
    const cost = towerStats.cost[0];  // 1级塔的成本

    // 检查金币是否足够
    if (this.gold < cost) {
      return;
    }

    // 扣除金币
    this.gold -= cost;
    this._notifyGoldChange();

    // 创建塔
    const tower = this.towerFactory.create(this.selectedTowerType, col, row);

    // 添加到塔数组
    this.towers.push(tower);

    // 在地图上放置塔
    this.gameMap.placeTower(col, row, tower);

    // 隐藏范围圆,重新显示放置范围
    this.gameMap.hideRangeCircle();
    this.gameMap.showPlacementRange(this.selectedTowerType);
  }

  /**
   * 升级塔
   * 升级指定的塔
   *
   * 逆向前原代码逻辑命名或类命名: `upgradeTower`
   * @param {Tower} tower - 要升级的塔
   */
  upgradeTower(tower) {
    // 检查塔是否存在
    if (!tower) {
      return;
    }

    // 检查是否已达到最大等级
    const towerStats = this._getTowerStats(tower.type);
    if (tower.level >= towerStats.cost.length) {
      return;
    }

    // 获取升级成本
    const cost = towerStats.cost[tower.level];

    // 检查金币是否足够
    if (this.gold < cost) {
      return;
    }

    // 扣除金币
    this.gold -= cost;
    this._notifyGoldChange();

    // 升级塔
    tower.upgrade();
  }

  /**
   * 出售塔
   * 出售指定的塔,返还 60% 的总投入成本
   *
   * 逆向前原代码逻辑命名或类命名: `sellTower`
   * @param {Tower} tower - 要出售的塔
   */
  sellTower(tower) {
    // 检查塔是否存在
    if (!tower) {
      return;
    }

    // 获取塔属性
    const towerStats = this._getTowerStats(tower.type);

    // 计算总投入成本 (所有等级的成本之和)
    let totalCost = 0;
    for (let i = 0; i <= tower.level; i++) {
      totalCost += towerStats.cost[i];
    }

    // 返还 60% 的金币
    const refund = Math.floor(totalCost * 0.6);
    this.gold += refund;
    this._notifyGoldChange();

    // 从地图上移除塔
    this.gameMap.removeTower(tower.gridCol, tower.gridRow);

    // 从塔数组中移除
    const index = this.towers.indexOf(tower);
    if (index !== -1) {
      this.towers.splice(index, 1);
    }

    // 销毁塔
    tower.destroy();

    // 取消选择
    this._deselectTower();
  }

  /**
   * 选择指定位置的塔
   *
   * 逆向前原代码逻辑命名或类命名: `_selectTowerAt`
   * @param {number} col - 列索引
   * @param {number} row - 行索引
   * @private
   */
  _selectTowerAt(col, row) {
    // 获取指定位置的塔
    const tower = this.gameMap.getTowerAt(col, row);

    if (tower) {
      // 选中塔
      this.selectedTower = tower;
      this.placingTower = false;
      this.selectedTowerType = null;

      // 显示塔的攻击范围
      this.gameMap.showTowerRange(tower);

      // 通知 UI
      if (this.onTowerSelect) {
        this.onTowerSelect(tower);
      }
    } else {
      // 取消选择
      this._deselectTower();
    }
  }

  /**
   * 取消选择塔
   *
   * 逆向前原代码逻辑命名或类命名: `_deselectTower`
   * @private
   */
  _deselectTower() {
    this.selectedTower = null;

    // 隐藏范围圆
    this.gameMap.hideRangeCircle();

    // 通知 UI
    if (this.onTowerSelect) {
      this.onTowerSelect(null);
    }
  }

  /**
   * 取消放置塔
   *
   * 逆向前原代码逻辑命名或类命名: `_cancelPlacement`
   * @private
   */
  _cancelPlacement() {
    this.placingTower = false;
    this.selectedTowerType = null;

    // 隐藏范围圆
    this.gameMap.hideRangeCircle();
  }

  /**
   * 获取塔的属性
   *
   * 逆向前原代码逻辑命名或类命名: `_getTowerStats`
   * @param {string} towerType - 塔类型
   * @returns {Object} 塔属性对象
   * @private
   */
  _getTowerStats(towerType) {
    // 从 GameConstants 模块获取塔属性
    const { TOWER_STATS } = GameConstants;
    return TOWER_STATS[towerType];
  }

  /**
   * 游戏主循环
   * 使用 requestAnimationFrame 驱动,每帧更新游戏状态
   *
   * 逆向前原代码逻辑命名或类命名: `_gameLoop`
   * @private
   */
  _gameLoop() {
    // 检查游戏状态
    if (this.state !== GameConstants.GAME_STATE.PLAYING) {
      return;
    }

    // 请求下一帧
    this.animationId = requestAnimationFrame(() => this._gameLoop());

    // 计算时间增量 (限制最大为 0.05 秒,防止卡顿导致的物理跳跃)
    const currentTime = performance.now();
    const deltaTime = Math.min((currentTime - this.lastTime) / 1000, 0.05);
    this.lastTime = currentTime;

    // 累加游戏时间
    this.elapsedTime += deltaTime;

    // 更新游戏状态
    this._update(deltaTime);

    // 渲染场景
    this.renderer.render();
  }

  /**
   * 更新游戏状态
   * 每帧更新所有实体和管理器
   *
   * 逆向前原代码逻辑命名或类命名: `_update`
   * @param {number} deltaTime - 时间增量 (秒)
   * @private
   */
  _update(deltaTime) {
    // 更新地图
    this.gameMap.update(deltaTime);

    // 更新大气效果
    this.renderer.updateAtmosphere(deltaTime);

    // 更新波次管理器
    this.waveManager.update(deltaTime);

    // 更新所有敌人
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      enemy.update(deltaTime, this.gameMap.path);

      // 检查敌人是否到达终点
      if (enemy.reachedEnd) {
        this.enemies.splice(i, 1);
        enemy.destroy();
        this.eventBus.emit('enemy:reachedBase', enemy);
      }
      // 检查敌人是否死亡
      else if (enemy.isDead) {
        this.enemies.splice(i, 1);
        this.effectManager.createDeathEffect(enemy);
        this.eventBus.emit('enemy:killed', enemy);
        enemy.destroy();
      }
    }

    // 更新所有塔 (塔会创建投射物)
    this.towers.forEach(tower => {
      const projectile = tower.update(deltaTime, this.enemies);
      if (projectile) {
        this.projectiles.push(projectile);
      }
    });

    // 更新所有投射物
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const projectile = this.projectiles[i];
      const hit = projectile.update(deltaTime);

      // 检查投射物是否命中
      if (hit) {
        this._handleProjectileHit(projectile);
        this.projectiles.splice(i, 1);
        projectile.destroy();
      }
      // 检查投射物是否过期
      else if (projectile.expired) {
        this.projectiles.splice(i, 1);
        projectile.destroy();
      }
    }

    // 更新所有特效
    this.effectManager.update(deltaTime);
  }

  /**
   * 处理投射物命中
   * 根据投射物类型应用不同的伤害效果
   *
   * 支持的伤害类型:
   * - arrow: 单体伤害
   * - cannon: 溅射伤害 (距离衰减)
   * - ice: 单体伤害 + 减速效果
   * - lightning: 连锁伤害 (伤害递减)
   * - sniper: 单体高伤害
   *
   * 逆向前原代码逻辑命名或类命名: `_handleProjectileHit`
   * @param {Projectile} projectile - 命中的投射物
   * @private
   */
  _handleProjectileHit(projectile) {
    const { damage, type, tower } = projectile;

    // ========== 炮塔溅射伤害 ==========
    if (type === 'cannon') {
      // 获取溅射半径
      const splashRadius = tower.getSplashRadius();

      // 创建爆炸特效
      this.effectManager.createExplosion(projectile.position, splashRadius);

      // 对范围内所有敌人造成伤害 (距离衰减)
      this.enemies.forEach(enemy => {
        const distance = projectile.position.distanceTo(enemy.mesh.position);
        if (distance <= splashRadius) {
          // 距离衰减: 1 - distance/radius * 0.5
          const damageMultiplier = 1 - distance / splashRadius * 0.5;
          enemy.takeDamage(damage * damageMultiplier);
        }
      });
    }
    // ========== 冰塔减速 ==========
    else if (type === 'ice') {
      // 造成伤害并应用减速效果
      if (projectile.target && !projectile.target.isDead) {
        projectile.target.takeDamage(damage);
        projectile.target.applySlow(tower.getSlowFactor(), tower.getSlowDuration());
      }
    }
    // ========== 闪电塔连锁 ==========
    else if (type === 'lightning') {
      // 获取连锁数量
      const chainCount = tower.getChainCount();
      const damageDecay = 0.7;  // 伤害递减系数

      // 查找连锁目标
      const chainTargets = this._findChainTargets(projectile.target, chainCount, tower.range);

      // 对第一个目标造成全额伤害
      let currentDamage = damage;
      if (projectile.target && !projectile.target.isDead) {
        projectile.target.takeDamage(currentDamage);
      }

      // 对连锁目标造成递减伤害
      for (let i = 0; i < chainTargets.length; i++) {
        currentDamage *= damageDecay;  // 伤害递减
        if (!chainTargets[i].isDead) {
          chainTargets[i].takeDamage(currentDamage);

          // 创建闪电特效 (从上一个目标到当前目标)
          const prevPosition = i === 0
            ? projectile.target.mesh.position
            : chainTargets[i - 1].mesh.position;
          this.effectManager.createLightningBolt(prevPosition, chainTargets[i].mesh.position);
        }
      }
    }
    // ========== 其他塔 (箭塔、狙击塔) - 单体伤害 ==========
    else if (projectile.target && !projectile.target.isDead) {
      projectile.target.takeDamage(damage);
    }

    // 创建击中特效
    this.effectManager.createHitEffect(projectile.position, type);
  }

  /**
   * 查找闪电链目标
   * 从起始目标开始,递归查找最近的敌人作为连锁目标
   *
   * 逆向前原代码逻辑命名或类命名: `_findChainTargets`
   * @param {Enemy} startTarget - 起始目标
   * @param {number} chainCount - 连锁数量
   * @param {number} range - 连锁范围
   * @returns {Enemy[]} 连锁目标数组
   * @private
   */
  _findChainTargets(startTarget, chainCount, range) {
    const targets = [];
    let currentTarget = startTarget;

    // 递归查找连锁目标
    for (let i = 0; i < chainCount; i++) {
      let nearestEnemy = null;
      let nearestDistance = Infinity;

      // 查找最近的敌人
      this.enemies.forEach(enemy => {
        // 跳过起始目标、已选中目标、死亡目标
        if (enemy === startTarget || targets.includes(enemy) || enemy.isDead) {
          return;
        }

        // 计算距离
        const distance = currentTarget.mesh.position.distanceTo(enemy.mesh.position);

        // 检查是否在范围内且距离最近
        if (distance < nearestDistance && distance <= range) {
          nearestDistance = distance;
          nearestEnemy = enemy;
        }
      });

      // 如果找不到目标,退出循环
      if (!nearestEnemy) {
        break;
      }

      // 添加到目标数组
      targets.push(nearestEnemy);

      // 更新当前目标
      currentTarget = nearestEnemy;
    }

    return targets;
  }

  /**
   * 游戏结束
   * 玩家生命值耗尽,游戏失败
   *
   * 逆向前原代码逻辑命名或类命名: `_gameOver`
   * @private
   */
  _gameOver() {
    // 设置为游戏失败状态
    this.state = GameConstants.GAME_STATE.GAMEOVER;

    // 取消动画帧
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }

    // 通知 UI
    this._notifyStateChange();

    // 启动空闲渲染
    this.renderer._idleRenderActive = true;
    this.renderer._idleRender();
  }

  /**
   * 游戏胜利
   * 所有波次完成,游戏胜利
   *
   * 逆向前原代码逻辑命名或类命名: `_victory`
   * @private
   */
  _victory() {
    // 设置为游戏胜利状态
    this.state = GameConstants.GAME_STATE.VICTORY;

    // 取消动画帧
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }

    // 通知 UI
    this._notifyStateChange();

    // 启动空闲渲染
    this.renderer._idleRenderActive = true;
    this.renderer._idleRender();
  }

  /**
   * 开始下一波敌人
   *
   * 逆向前原代码逻辑命名或类命名: `startNextWave`
   */
  startNextWave() {
    // 检查游戏状态
    if (this.state === GameConstants.GAME_STATE.PLAYING) {
      // 启动下一波
      this.waveManager.startNextWave();

      // 通知 UI
      this._notifyWaveChange();
    }
  }

  /**
   * 通知状态变化
   *
   * 逆向前原代码逻辑命名或类命名: `_notifyStateChange`
   * @private
   */
  _notifyStateChange() {
    if (this.onStateChange) {
      this.onStateChange(this.state);
    }
  }

  /**
   * 通知金币变化
   *
   * 逆向前原代码逻辑命名或类命名: `_notifyGoldChange`
   * @private
   */
  _notifyGoldChange() {
    if (this.onGoldChange) {
      this.onGoldChange(this.gold);
    }
  }

  /**
   * 通知生命变化
   *
   * 逆向前原代码逻辑命名或类命名: `_notifyLivesChange`
   * @private
   */
  _notifyLivesChange() {
    if (this.onLivesChange) {
      this.onLivesChange(this.lives);
    }
  }

  /**
   * 通知分数变化
   *
   * 逆向前原代码逻辑命名或类命名: `_notifyScoreChange`
   * @private
   */
  _notifyScoreChange() {
    if (this.onScoreChange) {
      this.onScoreChange(this.score);
    }
  }

  /**
   * 通知波次变化
   *
   * 逆向前原代码逻辑命名或类命名: `_notifyWaveChange`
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
