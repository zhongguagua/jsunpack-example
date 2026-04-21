/**
 * 箭塔
 * 单体物理伤害塔，具有高射速和中等射程，造型为八边形底座+四根装饰柱+长方形炮塔，升级时改变发光颜色和材质属性
 *
 * 逆向前原代码逻辑命名或类命名: `class M extends C` (webcrack.js:1821-1890)
 */

import * as THREE from 'three';
import { Tower } from './Tower.js';
import { TOWER, TOWER_STATS, GRID } from '../../config/GameConstants.js';
import ArrowProjectile from '../../projectiles/ArrowProjectile.js';

export default class ArrowTower extends Tower {
  /**
   * 创建箭塔实例
   * @param {THREE.Scene} scene - Three.js 场景对象
   * @param {number} gridCol - 网格列索引
   * @param {number} gridRow - 网格行索引
   */
  constructor(scene, gridCol, gridRow) {
    // 调用父类构造函数，塔类型为 ARROW
    super(scene, TOWER.TYPES.ARROW, gridCol, gridRow);
  }

  /**
   * 构建3D网格
   * 创建箭塔外观：八边形底座 + 四根装饰柱 + 长方形炮塔
   * @private
   */
  _buildMesh() {
    // 创建组容器
    const group = new THREE.Group();

    // 获取世界坐标位置
    const worldPos = this._getWorldPos();

    // 获取箭塔配置
    const stats = TOWER_STATS[TOWER.TYPES.ARROW];

    // ===== 创建底座（八边形圆柱体）=====
    const baseGeometry = new THREE.CylinderGeometry(0.6, 0.8, 0.4, 8);
    const baseMaterial = new THREE.MeshStandardMaterial({
      color: 0x8B8B8D,  // 灰色
      roughness: 0.7,
      metalness: 0.15
    });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = 0.2;
    base.castShadow = true;
    group.add(base);

    // ===== 创建炮塔身（长方体）=====
    const bodyGeometry = new THREE.CylinderGeometry(0.35, 0.5, 1.2, 8);
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: stats.color[0],       // 使用等级0的颜色
      emissive: stats.emissive[0], // 使用等级0的发光颜色
      roughness: 0.5,
      metalness: 0.3
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 1;
    body.castShadow = true;
    group.add(body);

    // ===== 创建四根装饰柱（分布在炮塔四周）=====
    for (let i = 0; i < 4; i++) {
      const pillarGeometry = new THREE.BoxGeometry(0.2, 0.3, 0.2);
      const pillar = new THREE.Mesh(pillarGeometry, bodyMaterial);

      // 计算柱子的位置（均匀分布在四周）
      const angle = (i / 4) * Math.PI * 2;
      pillar.position.set(
        Math.cos(angle) * 0.35,
        1.7,
        Math.sin(angle) * 0.35
      );
      pillar.castShadow = true;
      group.add(pillar);
    }

    // ===== 创建发光圆环（装饰）=====
    const ringGeometry = new THREE.TorusGeometry(0.7, 0.05, 8, 32);
    const ringMaterial = new THREE.MeshStandardMaterial({
      color: 0xFF66CC,  // 粉色
      transparent: true,
      opacity: 0.6
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.05;
    group.add(ring);

    // 设置组的位置
    group.position.copy(worldPos);

    // 保存网格引用
    this.mesh = group;

    // 添加到场景
    this.scene.add(this.mesh);
  }

  /**
   * 开火
   * 创建箭塔投射物并射向目标
   * @param {Object} target - 目标敌人
   * @returns {ArrowProjectile} 箭塔投射物对象
   * @private
   */
  _fire(target) {
    // 计算投射物生成位置（塔的顶部）
    const spawnPos = this.mesh.position.clone();
    spawnPos.y += 1.5;

    // 创建箭塔投射物
    return new ArrowProjectile(
      this.scene,
      spawnPos,
      target,
      this.damage,
      TOWER_STATS[TOWER.TYPES.ARROW].projectileSpeed
    );
  }

  /**
   * 更新视觉效果
   * 升级时更新炮塔和装饰柱的颜色和发光效果
   * @private
   */
  _updateVisual() {
    const stats = TOWER_STATS[TOWER.TYPES.ARROW];
    const newColor = stats.color[this.level];
    const newEmissive = stats.emissive[this.level];

    // 遍历网格的所有子对象
    this.mesh.traverse((child) => {
      if (child.isMesh && child.material && child.material.color) {
        const currentColor = child.material.color.getHex();

        // 检查是否是塔身或装饰柱的颜色（使用等级0/1/2的颜色）
        if (currentColor === stats.color[0] ||
            currentColor === stats.color[1] ||
            currentColor === stats.color[2]) {
          // 更新颜色
          child.material.color.setHex(newColor);
          // 更新发光颜色
          child.material.emissive.setHex(newEmissive);
        }
      }
    });
  }
}
