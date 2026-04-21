import Tower from './Tower.js';
import { TOWER, TOWER_STATS } from '../../config/GameConstants.js';
import IceProjectile from '../projectiles/IceProjectile.js';

/**
 * 冰塔类
 *
 * 功能特性：
 * - 减速单体伤害塔，具有中等射速和射程
 * - 攻击可对敌人施加减速效果（通过 getSlowFactor() 和 getSlowDuration()）
 * - 造型：六边形底座 + 中心水晶 + 环形轨道冰碎片
 * - 冰碎片会围绕水晶轨道旋转
 * - 升级时改变水晶和冰碎片的发光颜色
 *
 * 属性配置：
 * - 射程：5-7 单位（随等级提升）
 * - 伤害：10-30 点
 * - 射速：0.6-0.4 秒/次（随等级提升）
 * - 减速因子：0.5（50% 速度）
 * - 减速持续时间：2-3 秒
 *
 * 逆向前原代码逻辑命名: `class P extends C`
 */
export default class IceTower extends Tower {
  /**
   * 构造函数
   * @param {THREE.Scene} scene - Three.js 场景对象
   * @param {THREE.Vector3} gridPos - 网格位置
   * @param {number} level - 塔等级（0-2）
   */
  constructor(scene, gridPos, level) {
    // 调用父类构造函数，塔类型为 ICE
    super(scene, TOWER.TYPES.ICE, gridPos, level);
  }

  /**
   * 构建 3D 网格
   *
   * 造型结构：
   * - 六边形底座（圆柱体，6 边）
   * - 中心水晶（圆锥体，透明发光）
   * - 环形轨道（圆环体）
   * - 3 个冰碎片（圆锥体，围绕水晶轨道旋转）
   *
   * 逆向前原代码逻辑命名: `_buildMesh()`
   */
  _buildMesh() {
    // 创建组对象
    const group = new THREE.Group();

    // 获取世界坐标位置
    const worldPos = this._getWorldPos();

    // 获取冰塔配置数据
    const stats = TOWER_STATS[TOWER.TYPES.ICE];

    // ========== 创建六边形底座 ==========
    const baseGeometry = new THREE.CylinderGeometry(0.6, 0.8, 0.3, 6);
    const baseMaterial = new THREE.MeshStandardMaterial({
      color: 0x555500,         // 深黄色 (RGB: 85, 85, 0)
      roughness: 0.7,
      metalness: 0.15
    });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = 0.15;
    base.castShadow = true;
    group.add(base);

    // ========== 创建中心水晶 ==========
    const crystalGeometry = new THREE.ConeGeometry(0.5, 0);
    const crystalMaterial = new THREE.MeshStandardMaterial({
      color: stats.color[0],        // 等级 0 颜色
      emissive: stats.emissive[0],  // 等级 0 发光颜色
      roughness: 0.1,
      metalness: 0.3,
      transparent: true,
      opacity: 0.85
    });
    const crystal = new THREE.Mesh(crystalGeometry, crystalMaterial);
    crystal.position.y = 1;
    crystal.castShadow = true;
    group.add(crystal);

    // 保存水晶引用，用于后续动画和升级
    this.crystal = crystal;

    // ========== 创建环形轨道 ==========
    const orbitGeometry = new THREE.TorusGeometry(0.7, 0.05, 8, 16);
    const orbitMaterial = new THREE.MeshStandardMaterial({
      color: 0x66EFFF,         // 青色 (RGB: 102, 239, 255)
      transparent: true,
      opacity: 0.4
    });
    const orbit = new THREE.Mesh(orbitGeometry, orbitMaterial);
    orbit.position.y = 0.4;
    orbit.rotation.x = Math.PI / 2;  // 旋转 90 度放平
    orbit.castShadow = true;
    group.add(orbit);

    // ========== 创建 3 个冰碎片 ==========
    this.iceShards = [];
    const shardCount = 3;

    for (let i = 0; i < shardCount; i++) {
      // 冰碎片几何（小圆锥体）
      const shardGeometry = new THREE.ConeGeometry(0.12, 0);
      const shardMaterial = new THREE.MeshStandardMaterial({
        color: stats.color[0],
        emissive: stats.emissive[0],
        roughness: 0.1,
        metalness: 0.3,
        transparent: true,
        opacity: 0.75
      });
      const shard = new THREE.Mesh(shardGeometry, shardMaterial);
      shard.castShadow = true;

      // 计算轨道位置
      const angle = (Math.PI * 2 / shardCount) * i;  // 均匀分布在圆周上
      const radius = 0.7;

      shard.position.y = 1;

      // 保存轨道动画参数到 userData
      shard.userData.orbitAngle = angle;
      shard.userData.orbitRadius = radius;
      shard.userData.orbitSpeed = 1.5;

      // 设置初始位置
      shard.position.x = Math.cos(angle) * radius;
      shard.position.z = Math.sin(angle) * radius;

      group.add(shard);
      this.iceShards.push(shard);
    }

    // 设置整个组的位置
    group.position.copy(worldPos);

    // 保存网格引用
    this.mesh = group;

    // 添加到场景
    this.scene.add(this.mesh);
  }

  /**
   * 更新塔状态
   * @param {number} deltaTime - 时间增量（秒）
   * @param {Enemy[]} enemies - 敌人数组
   * @returns {boolean} 是否开火
   *
   * 逆向前原代码逻辑命名: `update(e, t)`
   */
  update(deltaTime, enemies) {
    // ========== 水晶自转动画 ==========
    if (this.crystal) {
      this.crystal.rotation.y += deltaTime * 2;  // 每秒旋转 2 弧度
    }

    // ========== 冰碎片轨道旋转动画 ==========
    if (this.iceShards) {
      for (const shard of this.iceShards) {
        // 更新轨道角度
        shard.userData.orbitAngle += deltaTime * shard.userData.orbitSpeed;

        const angle = shard.userData.orbitAngle;
        const radius = shard.userData.orbitRadius;

        // 计算新位置
        shard.position.x = Math.cos(angle) * radius;
        shard.position.z = Math.sin(angle) * radius;

        // 冰碎片自转
        shard.rotation.y += deltaTime * 3;
        shard.rotation.x += deltaTime * 2;
      }
    }

    // 调用父类的更新方法（查找目标、开火等）
    return super.update(deltaTime, enemies);
  }

  /**
   * 开火方法
   * @param {Enemy} target - 目标敌人
   * @returns {IceProjectile} 创建的冰塔投射物
   *
   * 逆向前原代码逻辑命名: `_fire(e)`
   */
  _fire(target) {
    // 从塔的位置创建投射物起始位置
    const spawnPos = this.mesh.position.clone();
    spawnPos.y += 1;  // 从水晶高度发射

    // 创建冰塔投射物
    return new IceProjectile(
      this.scene,
      spawnPos,
      target,
      this.damage,
      TOWER_STATS[TOWER.TYPES.ICE].projectileSpeed
    );
  }

  /**
   * 升级时更新视觉效果
   * - 改变水晶颜色和发光
   * - 改变所有冰碎片的颜色和发光
   *
   * 逆向前原代码逻辑命名: `_updateVisual()`
   */
  _updateVisual() {
    const stats = TOWER_STATS[TOWER.TYPES.ICE];
    const color = stats.color[this.level];
    const emissive = stats.emissive[this.level];

    // 更新水晶颜色
    if (this.crystal) {
      this.crystal.material.color.setHex(color);
      this.crystal.material.emissive.setHex(emissive);
    }

    // 更新所有冰碎片颜色
    if (this.iceShards) {
      for (const shard of this.iceShards) {
        shard.material.color.setHex(color);
        shard.material.emissive.setHex(emissive);
      }
    }
  }
}
