import Tower from './Tower.js';
import { TOWER, TOWER_STATS } from '../../config/GameConstants.js';
import LightningProjectile from '../projectiles/LightningProjectile.js';

/**
 * 闪电塔类
 *
 * 功能特性：
 * - 连锁范围伤害塔，具有低射速但可同时攻击多个目标
 * - 通过 getChainCount() 获取连锁数量（2-4 个目标）
 * - 造型：八边形底座 + 旋转线圈 + 顶部光球 + 发光环 + 三根天线
 * - 顶部光球和光环有脉冲闪烁效果
 * - 升级时改变线圈和光球的发光颜色
 *
 * 属性配置：
 * - 射程：4-6 单位（随等级提升）
 * - 伤害：15-35 点
 * - 射速：1.2-0.8 秒/次（随等级提升）
 * - 连锁数量：2-4 个目标（随等级提升）
 *
 * 逆向前原代码逻辑命名: `class b extends C`
 */
export default class LightningTower extends Tower {
  /**
   * 构造函数
   * @param {THREE.Scene} scene - Three.js 场景对象
   * @param {THREE.Vector3} gridPos - 网格位置
   * @param {number} level - 塔等级（0-2）
   */
  constructor(scene, gridPos, level) {
    // 调用父类构造函数，塔类型为 LIGHTNING
    super(scene, TOWER.TYPES.LIGHTNING, gridPos, level);
  }

  /**
   * 构建 3D 网格
   *
   * 造型结构：
   * - 八边形底座（圆柱体，8 边）
   * - 旋转线圈（开口圆柱体）
   * - 顶部光球（圆柱体，脉冲闪烁）
   * - 发光环（圆环体）
   * - 三根天线（细小圆柱体）
   *
   * 逆向前原代码逻辑命名: `_buildMesh()`
   */
  _buildMesh() {
    // 创建组对象
    const group = new THREE.Group();

    // 获取世界坐标位置
    const worldPos = this._getWorldPos();

    // 获取闪电塔配置数据
    const stats = TOWER_STATS[TOWER.TYPES.LIGHTNING];

    // ========== 创建八边形底座 ==========
    const baseGeometry = new THREE.CylinderGeometry(0.6, 0.8, 0.3, 8);
    const baseMaterial = new THREE.MeshStandardMaterial({
      color: 0x555500,         // 深黄色 (RGB: 85, 85, 0)
      roughness: 0.7,
      metalness: 0.15
    });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = 0.15;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    // ========== 创建旋转线圈 ==========
    // 使用开口圆柱体（radiusTop, radiusBottom, height, radialSegments, heightSegments, openEnded）
    const coilGeometry = new THREE.CylinderGeometryOpenEnded(0.3, 0.1, 32, 8, 2, 3);
    const coilMaterial = new THREE.MeshStandardMaterial({
      color: stats.color[0],
      emissive: stats.emissive[0],
      roughness: 0.3,
      metalness: 0.7
    });
    const coil = new THREE.Mesh(coilGeometry, coilMaterial);
    coil.position.y = 1;
    coil.castShadow = true;
    group.add(coil);

    // 保存线圈引用，用于后续动画
    this.coil = coil;

    // ========== 创建顶部光球 ==========
    const orbGeometry = new THREE.CylinderGeometry(0.2, 16, 12);
    const orbMaterial = new THREE.MeshStandardMaterial({
      color: 0xFFCCFC,         // 浅粉色 (RGB: 255, 204, 252)
      emissive: stats.emissive[0],
      emissiveIntensity: 2,
      transparent: true,
      opacity: 0.8,
      roughness: 0.2,
      metalness: 0.5
    });
    const topOrb = new THREE.Mesh(orbGeometry, orbMaterial);
    topOrb.position.y = 1.5;
    topOrb.castShadow = true;
    group.add(topOrb);

    // 保存光球引用，用于后续脉冲动画
    this.topOrb = topOrb;

    // ========== 创建发光环 ==========
    const ringGeometry = new THREE.TorusGeometry(0.7, 0.05, 8, 32);
    const ringMaterial = new THREE.MeshStandardMaterial({
      color: 0xFFCCFC,
      transparent: true,
      opacity: 0.4
    });
    const glowRing = new THREE.Mesh(ringGeometry, ringMaterial);
    glowRing.rotation.x = -Math.PI / 2;  // 旋转 -90 度放平
    glowRing.position.y = 0.31;
    group.add(glowRing);

    // 保存光环引用，用于后续脉冲动画
    this.glowRing = glowRing;

    // ========== 创建三根天线 ==========
    const antennaMaterial = new THREE.MeshStandardMaterial({
      color: 0x888888,         // 灰色 (RGB: 136, 136, 136)
      roughness: 0.3,
      metalness: 0.8
    });

    // 天线位置配置（相对中心）
    const antennaPositions = [
      { x: 0, z: 0 },          // 中心
      { x: 0.15, z: 0.15 },    // 右前
      { x: -0.15, z: 0.15 }    // 左前
    ];

    this.antennas = [];

    antennaPositions.forEach(pos => {
      // 创建细小圆柱体天线
      const antennaGeometry = new THREE.CylinderGeometry(0.015, 0.015, 0.4, 6);
      const antenna = new THREE.Mesh(antennaGeometry, antennaMaterial);
      antenna.position.set(pos.x, 1.45, pos.z);
      antenna.castShadow = true;
      group.add(antenna);
      this.antennas.push(antenna);
    });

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
    // ========== 线圈旋转动画 ==========
    if (this.coil) {
      this.coil.rotation.y += deltaTime * 3;  // 每秒旋转 3 弧度
    }

    // ========== 顶部光球脉冲动画 ==========
    if (this.topOrb) {
      // 透明度脉冲（0.2 ~ 0.8）
      this.topOrb.material.opacity = 0.5 + Math.sin(Date.now() * 0.005) * 0.3;

      // 发光强度脉冲（1.0 ~ 2.0）
      this.topOrb.material.emissiveIntensity = 1.5 + Math.sin(Date.now() * 0.004) * 0.5;
    }

    // ========== 发光环脉冲动画 ==========
    if (this.glowRing) {
      // 透明度脉冲（0.1 ~ 0.4）
      this.glowRing.material.opacity = 0.25 + Math.sin(Date.now() * 0.003) * 0.15;
    }

    // 调用父类的更新方法（查找目标、开火等）
    return super.update(deltaTime, enemies);
  }

  /**
   * 开火方法
   * @param {Enemy} target - 目标敌人
   * @returns {LightningProjectile} 创建的闪电投射物
   *
   * 逆向前原代码逻辑命名: `_fire(e)`
   */
  _fire(target) {
    // 从塔的位置创建投射物起始位置
    const spawnPos = this.mesh.position.clone();
    spawnPos.y += 1.5;  // 从光球高度发射

    // 创建闪电投射物（使用已有的 LightningProjectile 类）
    // 速度设为 100（闪电几乎是瞬发的）
    return new LightningProjectile(this.scene, spawnPos, target, this.damage, 100);
  }

  /**
   * 升级时更新视觉效果
   * - 改变线圈颜色和发光
   * - 改变光球发光颜色
   * - 改变光环颜色
   *
   * 逆向前原代码逻辑命名: `_updateVisual()`
   */
  _updateVisual() {
    const stats = TOWER_STATS[TOWER.TYPES.LIGHTNING];
    const color = stats.color[this.level];
    const emissive = stats.emissive[this.level];

    // 更新线圈颜色
    if (this.coil) {
      this.coil.material.color.setHex(color);
      this.coil.material.emissive.setHex(emissive);
    }

    // 更新光球发光颜色
    if (this.topOrb) {
      this.topOrb.material.emissive.setHex(emissive);
    }

    // 更新光环颜色
    if (this.glowRing) {
      this.glowRing.material.color.setHex(color);
    }
  }
}
