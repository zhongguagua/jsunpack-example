/**
 * 塔基类
 * 定义所有塔的核心行为，包括等级系统、属性应用（射程、伤害、射速）、3D网格构建、目标查找、瞄准逻辑、升级系统、特殊属性获取和资源清理
 *
 * 逆向前原代码逻辑命名或类命名: `class C` (webcrack.js:1650-1786)
 */

import * as THREE from 'three';
import { TOWER_STATS, GRID } from '../../config/GameConstants.js';

export class Tower {
  /**
   * 创建塔实例
   * @param {THREE.Scene} scene - Three.js 场景对象
   * @param {string} type - 塔的类型（arrow、cannon、ice、lightning、sniper）
   * @param {number} gridCol - 网格列索引
   * @param {number} gridRow - 网格行索引
   */
  constructor(scene, type, gridCol, gridRow) {
    /** Three.js 场景对象引用 */
    this.scene = scene;

    /** 塔的类型 */
    this.type = type;

    /** 网格列索引 */
    this.gridCol = gridCol;

    /** 网格行索引 */
    this.gridRow = gridRow;

    /** 塔的等级（0-2） */
    this.level = 0;

    /** 塔的3D网格对象 */
    this.mesh = null;

    /** 开火计时器（秒） */
    this.fireTimer = 0;

    /** 当前目标敌人 */
    this.target = null;

    /** 射程 */
    this.range = 0;

    /** 伤害值 */
    this.damage = 0;

    /** 射速（秒/次） */
    this.fireRate = 0;

    // 应用塔的属性
    this._applyStats();

    // 构建3D网格
    this._buildMesh();
  }

  /**
   * 应用塔的属性
   * 根据塔的类型和等级从配置中读取属性值
   * @private
   */
  _applyStats() {
    const stats = TOWER_STATS[this.type];
    this.range = stats.range[this.level];
    this.damage = stats.damage[this.level];
    this.fireRate = stats.fireRate[this.level];
  }

  /**
   * 构建3D网格
   * 默认实现：创建一个八边形圆柱体作为塔身
   * 子类可以重写此方法以创建自定义外观
   * @private
   */
  _buildMesh() {
    // 获取世界坐标位置
    const worldPos = this._getWorldPos();

    // 创建八边形圆柱体几何体
    const geometry = new THREE.CylinderGeometry(0.5, 0.7, 1.5, 8);

    // 创建材质（灰色）
    const material = new THREE.MeshPhongMaterial({
      color: 0x888888
    });

    // 创建网格
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.copy(worldPos);
    this.mesh.position.y = 0.75;
    this.mesh.castShadow = true;

    // 添加到场景
    this.scene.add(this.mesh);
  }

  /**
   * 获取塔的世界坐标位置
   * @returns {THREE.Vector3} 世界坐标
   * @private
   */
  _getWorldPos() {
    return new THREE.Vector3(
      this.gridCol * GRID.CELL_SIZE + GRID.CELL_SIZE / 2,
      0,
      this.gridRow * GRID.CELL_SIZE + GRID.CELL_SIZE / 2
    );
  }

  /**
   * 升级塔
   * @returns {boolean} 升级是否成功
   */
  upgrade() {
    // 检查是否已达到最大等级
    if (this.level >= 2) {
      return false;
    }

    // 升级
    this.level++;

    // 重新应用属性
    this._applyStats();

    // 更新视觉效果
    this._updateVisual();

    return true;
  }

  /**
   * 更新塔的视觉效果
   * 默认实现：更新网格材质颜色
   * 子类可以重写此方法以实现更复杂的视觉效果
   * @private
   */
  _updateVisual() {
    const stats = TOWER_STATS[this.type];
    if (this.mesh && this.mesh.material) {
      this.mesh.material.color.setHex(stats.color[this.level]);
    }
  }

  /**
   * 更新塔的状态
   * @param {number} deltaTime - 时间增量（秒）
   * @param {Array} enemies - 敌人数组
   * @returns {Object|null} 如果开火则返回投射物对象，否则返回null
   */
  update(deltaTime, enemies) {
    // 累加开火计时器
    this.fireTimer += deltaTime;

    // 查找目标
    this.target = this._findTarget(enemies);

    // 瞄准目标
    if (this.target) {
      this._lookAtTarget(this.target);
    }

    // 尝试开火
    if (this.target && this.fireTimer >= this.fireRate) {
      // 重置计时器
      this.fireTimer = 0;

      // 开火
      const projectile = this._fire(this.target);

      // 设置投射物的发射塔
      if (projectile) {
        projectile.tower = this;
      }

      return projectile;
    }

    return null;
  }

  /**
   * 查找目标敌人
   * 优先选择距离起点最远的敌人（在射程范围内）
   * @param {Array} enemies - 敌人数组
   * @returns {Object|null} 目标敌人，如果没有则返回null
   * @private
   */
  _findTarget(enemies) {
    let target = null;
    let maxDistance = -1;

    for (const enemy of enemies) {
      // 跳过已死亡或已到达终点的敌人
      if (enemy.isDead || enemy.reachedEnd) {
        continue;
      }

      // 计算距离
      const distance = this.mesh.position.distanceTo(enemy.mesh.position);

      // 检查是否在射程内且距离更远
      if (distance <= this.range && enemy.distanceTraveled > maxDistance) {
        maxDistance = enemy.distanceTraveled;
        target = enemy;
      }
    }

    return target;
  }

  /**
   * 瞄准目标敌人
   * @param {Object} target - 目标敌人
   * @private
   */
  _lookAtTarget(target) {
    // 获取塔的位置
    const towerPos = this.mesh.position.clone();

    // 获取目标位置
    const targetPos = target.mesh.position.clone();

    // 设置Y坐标相同（只旋转水平方向）
    targetPos.y = towerPos.y;

    // 瞄准
    this.mesh.lookAt(targetPos);
  }

  /**
   * 开火（虚方法，子类必须实现）
   * @param {Object} target - 目标敌人
   * @returns {Object|null} 投射物对象，基类返回null
   * @protected
   */
  _fire(target) {
    // 基类不实现开火逻辑，由子类实现
    return null;
  }

  /**
   * 获取溅射半径
   * @returns {number} 溅射半径，如果没有则返回0
   */
  getSplashRadius() {
    const stats = TOWER_STATS[this.type];
    if (stats.splashRadius) {
      return stats.splashRadius[this.level];
    } else {
      return 0;
    }
  }

  /**
   * 获取减速因子
   * @returns {number} 减速因子（0-1），如果没有则返回1（不减速）
   */
  getSlowFactor() {
    const stats = TOWER_STATS[this.type];
    if (stats.slowFactor) {
      return stats.slowFactor[this.level];
    } else {
      return 1;
    }
  }

  /**
   * 获取减速持续时间
   * @returns {number} 减速持续时间（秒），如果没有则返回0
   */
  getSlowDuration() {
    const stats = TOWER_STATS[this.type];
    if (stats.slowDuration) {
      return stats.slowDuration[this.level];
    } else {
      return 0;
    }
  }

  /**
   * 获取连锁数量
   * @returns {number} 连锁数量，如果没有则返回0
   */
  getChainCount() {
    const stats = TOWER_STATS[this.type];
    if (stats.chainCount) {
      return stats.chainCount[this.level];
    } else {
      return 0;
    }
  }

  /**
   * 销毁塔，释放资源
   */
  destroy() {
    if (this.mesh) {
      // 从场景中移除
      this.scene.remove(this.mesh);

      // 遍历销毁所有子对象的几何体和材质
      if (this.mesh.traverse) {
        this.mesh.traverse((child) => {
          if (child.geometry) {
            child.geometry.dispose();
          }
          if (child.material) {
            child.material.dispose();
          }
        });
      } else {
        // 直接销毁几何体和材质
        this.mesh.geometry.dispose();
        this.mesh.material.dispose();
      }
    }
  }
}
