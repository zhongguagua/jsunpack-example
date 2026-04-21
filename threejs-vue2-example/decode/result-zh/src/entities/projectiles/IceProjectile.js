import Projectile from './Projectile.js';

/**
 * 冰塔投射物类
 *
 * 功能特性：
 * - 继承自投射物基类
 * - 使用透明蓝色圆锥体造型
 * - 具有自转动画效果（X轴和Z轴同时旋转）
 * - 命中敌人时可施加减速效果（由塔的 getSlowFactor() 和 getSlowDuration() 提供）
 *
 * 逆向前原代码逻辑命名: `class O extends R.A`
 */
export default class IceProjectile extends Projectile {
  /**
   * 构造函数
   * @param {THREE.Scene} scene - Three.js 场景对象
   * @param {THREE.Vector3} position - 发射位置
   * @param {Enemy} target - 目标敌人对象
   * @param {number} damage - 伤害值
   * @param {number} speed - 投射物速度
   */
  constructor(scene, position, target, damage, speed) {
    // 调用父类构造函数，投射物类型为 "ice"
    super(scene, position, target, damage, speed, 'ice');
  }

  /**
   * 构建 3D 网格
   * - 使用圆锥体几何（ConeGeometry）
   * - 应用 Phong 光照材质（MeshPhongMaterial）
   * - 设置透明度和发光效果
   *
   * 逆向前原代码逻辑命名: `_buildMesh()`
   */
  _buildMesh() {
    // 创建圆锥体几何（半径 0.12，高度 0，无底面）
    const geometry = new THREE.ConeGeometry(0.12, 0);

    // 创建 Phong 光照材质
    const material = new THREE.MeshPhongMaterial({
      color: 0x66B9FF,        // 蓝色 (RGB: 102, 185, 255)
      emissive: 0x224666,     // 深蓝色发光 (RGB: 34, 70, 102)
      transparent: true,      // 启用透明
      opacity: 0.8            // 透明度 80%
    });

    // 创建网格
    this.mesh = new THREE.Mesh(geometry, material);

    // 设置位置
    this.mesh.position.copy(this.position);

    // 添加到场景
    this.scene.add(this.mesh);
  }

  /**
   * 更新投射物状态
   * @param {number} deltaTime - 时间增量（秒）
   * @returns {boolean} 是否存活
   *
   * 逆向前原代码逻辑命名: `update(e)`
   */
  update(deltaTime) {
    // 调用父类的更新方法（处理移动和碰撞检测）
    const isAlive = super.update(deltaTime);

    // 添加自转动画效果
    if (this.mesh) {
      // X轴旋转（每秒旋转 10 弧度）
      this.mesh.rotation.x += deltaTime * 10;

      // Z轴旋转（每秒旋转 8 弧度）
      this.mesh.rotation.z += deltaTime * 8;
    }

    return isAlive;
  }
}
