/**
 * 箭塔投射物
 * 继承自投射物基类，使用箭矢造型（圆柱体箭身+圆锥体箭头），具有朝向目标跟随能力，颜色为金黄色系
 *
 * 逆向前原代码逻辑命名或类命名: `class A extends R.A` (webcrack.js:1787-1820)
 */

import * as THREE from 'three';
import Projectile from './Projectile.js';

export default class ArrowProjectile extends Projectile {
  /**
   * 创建箭塔投射物
   * @param {THREE.Scene} scene - Three.js 场景对象
   * @param {THREE.Vector3} position - 初始位置
   * @param {Object} target - 目标敌人
   * @param {number} damage - 伤害值
   * @param {number} speed - 飞行速度
   */
  constructor(scene, position, target, damage, speed) {
    // 调用父类构造函数，投射物类型为 "arrow"
    super(scene, position, target, damage, speed, 'arrow');
  }

  /**
   * 构建3D网格
   * 创建箭矢造型：圆柱体箭身 + 圆锥体箭头
   * @private
   */
  _buildMesh() {
    // 创建组容器
    const group = new THREE.Group();

    // ===== 创建箭身（圆柱体）=====
    const shaftGeometry = new THREE.CylinderGeometry(0.03, 0.03, 0.6, 4);
    // 旋转圆柱体使其沿Z轴方向
    shaftGeometry.rotateX(Math.PI / 2);

    const shaftMaterial = new THREE.MeshStandardMaterial({
      color: 0xCCAA66  // 金黄色
    });

    const shaft = new THREE.Mesh(shaftGeometry, shaftMaterial);
    group.add(shaft);

    // ===== 创建箭头（圆锥体）=====
    const headGeometry = new THREE.ConeGeometry(0.06, 0.15, 4);
    // 旋转圆锥体使其沿Z轴方向
    headGeometry.rotateX(Math.PI / 2);

    const headMaterial = new THREE.MeshStandardMaterial({
      color: 0xCCCCCC  // 浅灰色
    });

    const head = new THREE.Mesh(headGeometry, headMaterial);
    // 箭头位于箭身前端
    head.position.z = -0.35;
    group.add(head);

    // 设置组的位置
    group.position.copy(this.position);

    // 保存网格引用
    this.mesh = group;

    // 添加到场景
    this.scene.add(this.mesh);
  }

  /**
   * 更新投射物状态
   * @param {number} deltaTime - 时间增量（秒）
   * @returns {boolean} 如果投射物命中目标则返回true
   */
  update(deltaTime) {
    // 调用父类更新方法
    const hit = super.update(deltaTime);

    // 朝向目标
    if (this.mesh && this.target && !this.target.isDead) {
      this.mesh.lookAt(this.target.mesh.position);
    }

    return hit;
  }
}
