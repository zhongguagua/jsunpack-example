/**
 * 炮塔
 * 范围溅射伤害塔，具有低射速但高伤害和溅射效果，造型为八边形底座+可旋转炮塔身+炮管，炮塔可独立旋转瞄准，升级时改变炮塔颜色和发光效果
 *
 * 逆向前原代码逻辑命名或类命名: `class I extends C` (webcrack.js:1906-2009)
 */

import * as THREE from 'three';
import { Tower } from './Tower.js';
import { TOWER, TOWER_STATS, GRID } from '../../config/GameConstants.js';
import CannonProjectile from '../../projectiles/CannonProjectile.js';

export default class CannonTower extends Tower {
  /**
   * 创建炮塔实例
   * @param {THREE.Scene} scene - Three.js 场景对象
   * @param {number} gridCol - 网格列索引
   * @param {number} gridRow - 网格行索引
   */
  constructor(scene, gridCol, gridRow) {
    // 调用父类构造函数，塔类型为 CANNON
    super(scene, TOWER.TYPES.CANNON, gridCol, gridRow);
  }

  /**
   * 构建3D网格
   * 创建炮塔外观：八边形底座 + 可旋转炮塔身 + 炮管
   * @private
   */
  _buildMesh() {
    // 创建主组容器
    const mainGroup = new THREE.Group();

    // 获取世界坐标位置
    const worldPos = this._getWorldPos();

    // 获取炮塔配置
    const stats = TOWER_STATS[TOWER.TYPES.CANNON];

    // ===== 创建底座（八边形圆柱体）=====
    const baseGeometry = new THREE.CylinderGeometry(0.7, 0.9, 0.3, 8);
    const baseMaterial = new THREE.MeshStandardMaterial({
      color: 0x555555,  // 深灰色
      roughness: 0.7,
      metalness: 0.15
    });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = 0.15;
    base.castShadow = true;
    mainGroup.add(base);

    // ===== 创建发光圆环（底座装饰）=====
    const glowRingGeometry = new THREE.TorusGeometry(0.82, 0.04, 8, 32);
    const glowRingMaterial = new THREE.MeshStandardMaterial({
      color: 0xFF6666,  // 浅红色
      transparent: true,
      opacity: 0.6
    });
    const glowRing = new THREE.Mesh(glowRingGeometry, glowRingMaterial);
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.y = 0.32;
    mainGroup.add(glowRing);

    // 保存发光圆环引用
    this.glowRing = glowRing;

    // ===== 创建炮塔组（可旋转部分）=====
    const turretGroup = new THREE.Group();
    turretGroup.position.y = 0.5;

    // ----- 炮塔身（圆柱体）-----
    const bodyGeometry = new THREE.CylinderGeometry(0.45, 8, 6);
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: stats.color[0],       // 使用等级0的颜色
      emissive: stats.emissive[0], // 使用等级0的发光颜色
      roughness: 0.4,
      metalness: 0.4,
      flatShading: true
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.castShadow = true;
    // 标记为炮塔身（用于后续更新视觉效果）
    body.userData.isBody = true;
    turretGroup.add(body);

    // ----- 炮管（长圆柱体）-----
    const barrelGeometry = new THREE.CylinderGeometry(0.12, 0.15, 0.8, 8);
    barrelGeometry.rotateX(Math.PI / 2);
    const barrelMaterial = new THREE.MeshStandardMaterial({
      color: 0x333333,  // 深灰色
      roughness: 0.3,
      metalness: 0.8
    });
    const barrel = new THREE.Mesh(barrelGeometry, barrelMaterial);
    barrel.position.z = -0.5;
    barrel.castShadow = true;
    turretGroup.add(barrel);

    // ----- 炮口环（圆环）-----
    const muzzleGeometry = new THREE.TorusGeometry(0.14, 0.03, 6, 12);
    muzzleGeometry.rotateX(Math.PI / 2);
    const muzzleMaterial = new THREE.MeshStandardMaterial({
      color: 0x333333,  // 深灰色
      roughness: 0.3,
      metalness: 0.8
    });
    const muzzle = new THREE.Mesh(muzzleGeometry, muzzleMaterial);
    muzzle.position.z = -0.9;
    muzzle.castShadow = true;
    turretGroup.add(muzzle);

    // 将炮塔组添加到主组
    mainGroup.add(turretGroup);

    // 保存炮塔组引用（用于瞄准）
    this.turretGroup = turretGroup;

    // 设置主组的位置
    mainGroup.position.copy(worldPos);

    // 保存网格引用
    this.mesh = mainGroup;

    // 添加到场景
    this.scene.add(this.mesh);
  }

  /**
   * 瞄准目标敌人
   * 只旋转炮塔部分，不旋转底座
   * @param {Object} target - 目标敌人
   * @private
   */
  _lookAtTarget(target) {
    if (this.turretGroup) {
      // 获取目标位置
      const targetPos = target.mesh.position.clone();

      // 设置Y坐标为炮塔组的高度（只旋转水平方向）
      targetPos.y = this.turretGroup.parent.position.y + 0.5;

      // 炮塔瞄准目标
      this.turretGroup.lookAt(targetPos);
    }
  }

  /**
   * 开火
   * 创建炮塔投射物并射向目标
   * @param {Object} target - 目标敌人
   * @returns {CannonProjectile} 炮塔投射物对象
   * @private
   */
  _fire(target) {
    // 计算投射物生成位置（塔的顶部）
    const spawnPos = this.mesh.position.clone();
    spawnPos.y += 1;

    // 创建炮塔投射物
    return new CannonProjectile(
      this.scene,
      spawnPos,
      target,
      this.damage,
      TOWER_STATS[TOWER.TYPES.CANNON].projectileSpeed
    );
  }

  /**
   * 更新视觉效果
   * 升级时更新炮塔身的颜色和发光效果
   * @private
   */
  _updateVisual() {
    const stats = TOWER_STATS[TOWER.TYPES.CANNON];
    const newColor = stats.color[this.level];
    const newEmissive = stats.emissive[this.level];

    // 遍历炮塔组的所有子对象
    if (this.turretGroup) {
      this.turretGroup.traverse((child) => {
        // 更新颜色
        if (child.isMesh && child.material && child.material.color) {
          const currentColor = child.material.color.getHex();

          // 检查是否是炮塔身的颜色（使用等级0/1/2的颜色）
          if (currentColor === stats.color[0] ||
              currentColor === stats.color[1] ||
              currentColor === stats.color[2]) {
            // 更新颜色
            child.material.color.setHex(newColor);
          }
        }

        // 更新发光颜色（只更新炮塔身）
        if (child.isMesh && child.userData.isBody && child.material && child.material.emissive) {
          const currentEmissive = child.material.emissive.getHex();

          // 检查是否是炮塔身的发光颜色（使用等级0/1/2的发光颜色）
          if (currentEmissive === stats.emissive[0] ||
              currentEmissive === stats.emissive[1] ||
              currentEmissive === stats.emissive[2]) {
            // 更新发光颜色
            child.material.emissive.setHex(newEmissive);
          }
        }
      });
    }
  }
}
