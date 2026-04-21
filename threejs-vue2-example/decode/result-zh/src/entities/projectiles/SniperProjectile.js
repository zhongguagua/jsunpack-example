import Projectile from './Projectile.js';

/**
 * 狙击塔投射物类
 *
 * 功能特性：
 * - 继承自投射物基类
 * - 使用长条形圆柱体造型
 * - 具有高速度和追踪能力
 * - 会始终朝向目标移动（实时 lookAt）
 *
 * 逆向前原代码逻辑命名: `class G extends R.A`
 */
export default class SniperProjectile extends Projectile {
  /**
   * 构造函数
   * @param {THREE.Scene} scene - Three.js 场景对象
   * @param {THREE.Vector3} position - 发射位置
   * @param {Enemy} target - 目标敌人对象
   * @param {number} damage - 伤害值
   * @param {number} speed - 投射物速度
   */
  constructor(scene, position, target, damage, speed) {
    // 调用父类构造函数，投射物类型为 "sniper"
    super(scene, position, target, damage, speed, 'sniper');
  }

  /**
   * 构建 3D 网格
   * - 使用组对象组合多个几何体
   * - 细长圆柱体作为弹身（0.02 x 0.04 x 0.8）
   * - 稍粗圆柱体作为尾部（0.08 x 6 x 4）
   * - 使用标准材质（MeshStandardMaterial）
   *
   * 逆向前原代码逻辑命名: `_buildMesh()`
   */
  _buildMesh() {
    // 创建组对象
    const group = new THREE.Group();

    // ========== 创建细长弹身 ==========
    // 圆柱体（顶部半径 0.02，底部半径 0.04，高度 0.8，4 边）
    const bodyGeometry = new THREE.CylinderGeometry(0.02, 0.04, 0.8, 4);
    bodyGeometry.rotateX(Math.PI / 2);  // 旋转 90 度使其沿 Z 轴

    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: 0xFFBEBE,         // 浅粉色 (RGB: 255, 190, 190)
      transparent: true,
      opacity: 0.9
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    group.add(body);

    // ========== 创建尾部 ==========
    // 圆柱体（半径 0.08，高度 6，6 边）
    const tailGeometry = new THREE.CylinderGeometry(0.08, 6, 4);
    const tailMaterial = new THREE.MeshStandardMaterial({
      color: 0xFFC8F9          // 浅紫粉色 (RGB: 255, 200, 249)
    });
    const tail = new THREE.Mesh(tailGeometry, tailMaterial);
    tail.position.z = -0.4;  // 放在弹身后部
    group.add(tail);

    // 设置位置
    group.position.copy(this.position);

    // 保存网格引用
    this.mesh = group;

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

    // ========== 实时朝向目标 ==========
    if (this.mesh && this.target && !this.target.isDead) {
      // 始终朝向目标的位置
      this.mesh.lookAt(this.target.mesh.position);
    }

    return isAlive;
  }
}
