/**
 * 炮塔投射物
 * 继承自投射物基类，使用深灰色圆柱体造型，具有物理碰撞和溅射伤害能力
 *
 * 逆向前原代码逻辑命名或类命名: `class L extends R.A` (webcrack.js:1891-1905)
 */

import * as THREE from 'three';
import Projectile from './Projectile.js';

export default class CannonProjectile extends Projectile {
  /**
   * 创建炮塔投射物
   * @param {THREE.Scene} scene - Three.js 场景对象
   * @param {THREE.Vector3} position - 初始位置
   * @param {Object} target - 目标敌人
   * @param {number} damage - 伤害值
   * @param {number} speed - 飞行速度
   */
  constructor(scene, position, target, damage, speed) {
    // 调用父类构造函数，投射物类型为 "cannon"
    super(scene, position, target, damage, speed, 'cannon');
  }

  /**
   * 构建3D网格
   * 创建深灰色圆柱体作为炮弹
   * @private
   */
  _buildMesh() {
    // 创建圆柱体几何体（炮弹造型）
    const geometry = new THREE.CylinderGeometry(0.15, 8, 6);

    // 创建材质（深灰色，高光）
    const material = new THREE.MeshPhongMaterial({
      color: 0x333333,  // 深灰色
      shininess: 50
    });

    // 创建网格
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.copy(this.position);

    // 添加到场景
    this.scene.add(this.mesh);
  }
}
