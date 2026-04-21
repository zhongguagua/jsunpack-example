import { ENEMY } from '../config/GameConstants.js';
import NormalEnemy from '../entities/enemies/NormalEnemy.js';
import FastEnemy from '../entities/enemies/FastEnemy.js';
import TankEnemy from '../entities/enemies/TankEnemy.js';
import FlyingEnemy from '../entities/enemies/FlyingEnemy.js';
import BossEnemy from '../entities/enemies/BossEnemy.js';

/**
 * 敌人工厂类 - 根据敌人类型枚举创建对应的敌人实例
 * 支持所有5种敌人类型(普通、快速、坦克、飞行、BOSS)的实例化
 * 提供统一的敌人创建接口
 *
 * 设计模式: 工厂模式（Factory Pattern）
 *
 * 逆向前原代码逻辑命名或类命名: `class k`
 */
export default class EnemyFactory {
  /**
   * 构造函数
   * @param {THREE.Scene} scene - Three.js 场景对象
   */
  constructor(scene) {
    this.scene = scene;
  }

  /**
   * 工厂方法 - 根据敌人类型创建对应的敌人实例
   *
   * 支持的敌人类型:
   * - ENEMY.TYPES.NORMAL: 普通敌人（立方体+六面体+手臂造型）
   * - ENEMY.TYPES.FAST: 快速敌人（圆锥体+三根触须）
   * - ENEMY.TYPES.TANK: 坦克敌人（大型立方体+炮塔+两侧炮管）
   * - ENEMY.TYPES.FLYING: 飞行敌人（圆柱体机身+翅膀）
   * - ENEMY.TYPES.BOSS: BOSS敌人（超大立方体+胸口核心+双层光环）
   *
   * 如果传入未知类型,默认回退到普通敌人
   *
   * 逆向前原代码逻辑命名或类命名: `create`
   * @param {string} enemyType - 敌人类型枚举值
   * @param {number} multiplier - HP倍率,默认为1
   * @returns {Enemy} 创建的敌人实例
   */
  create(enemyType, multiplier = 1) {
    // 根据敌人类型创建对应的敌人实例
    switch (enemyType) {
      case ENEMY.TYPES.NORMAL:
        // 普通敌人 - 基础敌人类型
        return new NormalEnemy(this.scene, multiplier);

      case ENEMY.TYPES.FAST:
        // 快速敌人 - 低HP高速度
        return new FastEnemy(this.scene, multiplier);

      case ENEMY.TYPES.TANK:
        // 坦克敌人 - 高HP低速度
        return new TankEnemy(this.scene, multiplier);

      case ENEMY.TYPES.FLYING:
        // 飞行敌人 - 具有飞行能力
        return new FlyingEnemy(this.scene, multiplier);

      case ENEMY.TYPES.BOSS:
        // BOSS敌人 - 超高HP的最终BOSS
        return new BossEnemy(this.scene, multiplier);

      default:
        // 未知类型 - 回退到普通敌人并输出警告
        console.warn(`Unknown enemy type: ${enemyType}`);
        return new NormalEnemy(this.scene, multiplier);
    }
  }
}
