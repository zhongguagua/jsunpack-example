/**
 * 投射物基类
 * 定义所有投射物的核心行为，包括生命周期管理、目标追踪、移动更新、碰撞检测和资源清理
 *
 * 逆向前原代码逻辑命名或类命名: `class n` (模块 206)
 */

import * as THREE from 'three';

export default class Projectile {
  /**
   * 创建一个投射物实例
   * @param {THREE.Scene} scene - Three.js 场景对象
   * @param {THREE.Vector3} position - 投射物初始位置
   * @param {Object} target - 目标敌人对象，需包含 mesh.position、isDead、reachedEnd 属性
   * @param {number} damage - 投射物造成的伤害值
   * @param {number} speed - 投射物飞行速度（单位/秒）
   * @param {string} type - 投射物类型（如 "arrow", "cannon", "ice", "lightning", "sniper"）
   * @param {Object} tower - 发射此投射物的塔对象
   */
  constructor(scene, position, target, damage, speed, type, tower) {
    /** @type {THREE.Scene} Three.js 场景对象引用 */
    this.scene = scene;

    /** @type {THREE.Vector3} 投射物当前位置（克隆自初始位置） */
    this.position = position.clone();

    /** @type {Object} 目标敌人对象 */
    this.target = target;

    /** @type {number} 伤害值 */
    this.damage = damage;

    /** @type {number} 飞行速度 */
    this.speed = speed;

    /** @type {string} 投射物类型标识 */
    this.type = type;

    /** @type {Object} 发射此投射物的塔对象 */
    this.tower = tower;

    /** @type {THREE.Mesh|null} 投射物的 3D 网格对象 */
    this.mesh = null;

    /** @type {boolean} 投射物是否已过期（应该被销毁） */
    this.expired = false;

    /** @type {number} 最大生命周期（秒），超过此时间投射物自动销毁 */
    this.maxLifetime = 5;

    /** @type {number} 当前已存活时间（秒） */
    this.lifetime = 0;

    // 构建投射物的 3D 模型
    this._buildMesh();
  }

  /**
   * 构建投射物的 3D 网格模型
   * 子类可以重写此方法以创建不同外观的投射物
   * @protected
   */
  _buildMesh() {
    // 创建圆柱体几何（半径0.1，高度6，径向分段4）
    const geometry = new THREE.CylinderGeometry(0.1, 6, 4);

    // 创建白色标准材质
    const material = new THREE.MeshStandardMaterial({
      color: 16777215 // 白色 (十进制RGB)
    });

    // 创建网格对象
    this.mesh = new THREE.Mesh(geometry, material);

    // 设置网格位置
    this.mesh.position.copy(this.position);

    // 将网格添加到场景中
    this.scene.add(this.mesh);
  }

  /**
   * 每帧更新投射物状态
   * @param {number} deltaTime - 距离上一帧的时间增量（秒）
   * @returns {boolean} 如果投射物命中目标返回 true，否则返回 false
   */
  update(deltaTime) {
    // 更新存活时间
    this.lifetime += deltaTime;

    // 检查是否超过最大生命周期
    if (this.lifetime > this.maxLifetime) {
      this.expired = true;
      return false;
    }

    // 检查目标是否仍然有效（目标死亡或到达终点则失效）
    if (!this.target || this.target.isDead || this.target.reachedEnd) {
      this.expired = true;
      return false;
    }

    // 计算从当前位置到目标位置的方向向量
    const targetPosition = this.target.mesh.position.clone();
    const direction = targetPosition.sub(this.position).normalize();

    // 计算本帧移动距离
    const distance = this.speed * deltaTime;

    // 更新投射物位置
    this.position.add(direction.multiplyScalar(distance));

    // 同步网格位置
    this.mesh.position.copy(this.position);

    // 计算到目标的距离
    const distanceToTarget = this.position.distanceTo(this.target.mesh.position);

    // 如果距离小于 0.5，视为命中目标
    return distanceToTarget < 0.5;
  }

  /**
   * 销毁投射物并清理所有资源
   * 包括从场景中移除网格、释放几何体和材质以避免内存泄漏
   */
  destroy() {
    if (this.mesh) {
      // 从场景中移除网格
      this.scene.remove(this.mesh);

      // 遍历网格及其所有子对象，释放几何体和材质
      if (this.mesh.traverse) {
        this.mesh.traverse((object) => {
          if (object.geometry) {
            object.geometry.dispose();
          }
          if (object.material) {
            object.material.dispose();
          }
        });
      } else {
        // 如果没有 traverse 方法（旧版 Three.js），直接释放
        if (this.mesh.geometry) {
          this.mesh.geometry.dispose();
        }
        if (this.mesh.material) {
          this.mesh.material.dispose();
        }
      }
    }
  }
}
