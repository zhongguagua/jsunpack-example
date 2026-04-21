import { TOWER } from '../config/GameConstants.js';
import ArrowTower from '../entities/towers/ArrowTower.js';
import CannonTower from '../entities/towers/CannonTower.js';
import IceTower from '../entities/towers/IceTower.js';
import LightningTower from '../entities/towers/LightningTower.js';
import SniperTower from '../entities/towers/SniperTower.js';

/**
 * 塔工厂类
 *
 * 功能特性：
 * - 根据塔类型字符串创建对应的塔实例
 * - 支持所有 5 种塔类型的实例化
 * - 提供统一的塔创建接口
 * - 未知类型时回退到箭塔并输出警告
 *
 * 设计模式：
 * - 工厂模式（Factory Pattern）
 * - 封装对象创建逻辑
 * - 解耦塔的使用和实现
 *
 * 支持的塔类型：
 * - ARROW: 箭塔（高射速单体伤害）
 * - CANNON: 炮塔（低射速范围伤害）
 * - ICE: 冰塔（减速单体伤害）
 * - LIGHTNING: 闪电塔（连锁范围伤害）
 * - SNIPER: 狙击塔（超远射程单体高伤）
 *
 * 逆向前原代码逻辑命名: `class N`
 */
export default class TowerFactory {
  /**
   * 构造函数
   * @param {THREE.Scene} scene - Three.js 场景对象
   */
  constructor(scene) {
    this.scene = scene;
  }

  /**
   * 创建塔实例
   * @param {string} towerType - 塔类型字符串（来自 TOWER.TYPES）
   * @param {THREE.Vector3} gridPos - 网格位置
   * @param {number} level - 塔等级（0-2）
   * @returns {Tower} 创建的塔实例
   *
   * 逆向前原代码逻辑命名: `create(e, t, s)`
   */
  create(towerType, gridPos, level) {
    // 根据塔类型创建对应的塔实例
    switch (towerType) {
      case TOWER.TYPES.ARROW:
        // 箭塔 - 高射速单体伤害塔
        return new ArrowTower(this.scene, gridPos, level);

      case TOWER.TYPES.CANNON:
        // 炮塔 - 低射速范围伤害塔
        return new CannonTower(this.scene, gridPos, level);

      case TOWER.TYPES.ICE:
        // 冰塔 - 减速单体伤害塔
        return new IceTower(this.scene, gridPos, level);

      case TOWER.TYPES.LIGHTNING:
        // 闪电塔 - 连锁范围伤害塔
        return new LightningTower(this.scene, gridPos, level);

      case TOWER.TYPES.SNIPER:
        // 狙击塔 - 超远射程单体高伤塔
        return new SniperTower(this.scene, gridPos, level);

      default:
        // 未知类型 - 输出警告并回退到箭塔
        console.warn(`Unknown tower type: ${towerType}`);
        return new ArrowTower(this.scene, gridPos, level);
    }
  }
}
