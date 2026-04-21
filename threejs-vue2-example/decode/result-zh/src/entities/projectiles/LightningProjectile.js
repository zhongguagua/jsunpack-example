/**
 * 闪电塔投射物类
 * 继承自投射物基类，实现闪电塔的特殊投射物效果
 * 闪电投射物使用透明材质，且立即命中目标（不需要飞行时间）
 *
 * 逆向前原代码逻辑命名或类命名: `class o extends i.A` (模块 1787)
 */

import Projectile from './Projectile.js';
import * as THREE from 'three';

export default class LightningProjectile extends Projectile {
  /**
   * 创建一个闪电投射物实例
   * @param {THREE.Scene} scene - Three.js 场景对象
   * @param {THREE.Vector3} position - 投射物初始位置
   * @param {Object} target - 目标敌人对象
   * @param {number} damage - 伤害值
   * @param {Object} tower - 发射此投射物的塔对象
   */
  constructor(scene, position, target, damage, tower) {
    // 调用父类构造函数，类型固定为 "lightning"
    super(scene, position, target, damage, 0, "lightning", tower);
  }

  /**
   * 重写父类方法，构建闪电投射物的特殊网格
   * 使用更细的圆柱体和完全透明的材质
   * @protected
   */
  _buildMesh() {
    // 创建细长的圆柱体几何（半径0.05，高度4，径向分段4）
    const geometry = new THREE.CylinderGeometry(0.05, 4, 4);

    // 创建青色透明材质
    const material = new THREE.MeshStandardMaterial({
      color: 16777028, // 青色 (十进制RGB)
      transparent: true, // 启用透明
      opacity: 0 // 完全透明（闪电效果通过其他方式渲染）
    });

    // 创建网格对象
    this.mesh = new THREE.Mesh(geometry, material);

    // 设置网格位置
    this.mesh.position.copy(this.position);

    // 将网格添加到场景中
    this.scene.add(this.mesh);
  }

  /**
   * 重写父类方法，闪电投射物立即命中目标
   * 不需要计算移动距离，直接返回 true 表示命中
   * @returns {boolean} 始终返回 true，表示立即命中
   */
  update() {
    // 闪电立即命中，不需要移动
    return true;
  }
}
