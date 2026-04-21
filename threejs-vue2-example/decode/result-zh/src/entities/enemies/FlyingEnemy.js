import Enemy from '../Enemy.js';
import { ENEMY, ENEMY_STATS } from '../../config/GameConstants.js';
import * as THREE from 'three';

/**
 * 飞行敌人类 - 继承自Enemy基类
 * 使用圆柱体机身+顶部球体+两侧翅膀的造型
 * 具有飞行能力和翅膀扇动动画,会在空中高度移动
 *
 * 逆向前原代码逻辑命名或类命名: `class H`
 */
export default class FlyingEnemy extends Enemy {
  /**
   * 构造函数
   * @param {THREE.Scene} scene - Three.js 场景对象
   * @param {number} multiplier - HP倍率,默认为1
   */
  constructor(scene, multiplier = 1) {
    // 获取飞行敌人的基础属性配置
    const stats = ENEMY_STATS[ENEMY.TYPES.FLYING];

    // 调用父类构造函数初始化敌人
    super(scene, {
      type: ENEMY.TYPES.FLYING,             // 敌人类型: 飞行
      hp: stats.baseHp * multiplier,        // HP = 基础HP * 倍率
      speed: stats.speed,                   // 移动速度
      reward: stats.reward,                 // 击杀奖励
      size: stats.size,                     // 敌人大小
      color: stats.color,                   // 颜色
      flying: true,                         // 启用飞行
      flyHeight: stats.flyHeight            // 飞行高度
    });
  }

  /**
   * 构建3D网格模型
   * 造型结构:
   *      ┌───┐
   *      │球体│  ← 顶部球体（橙色）
   *     ─┴───┴─
   *    │圆柱体机身│  ← 机身（圆柱体）
   *   ╱ ┌───┐ ╲
   *  ╱  │翅膀│  ╲  ← 两侧翅膀（圆盘，可扇动）
   * ╱    └───┘   ╲
   *
   * 逆向前原代码逻辑命名或类命名: `_buildMesh`
   */
  _buildMesh() {
    // 创建一个组来容纳所有网格
    const group = new THREE.Group();

    // 1. 圆柱体机身
    const bodyGeometry = new THREE.CylinderGeometry(0.25, 0.25, 6, 4);
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: this.color,                    // 使用配置的颜色
      emissive: this.emissive || 0x000A23,  // 发光颜色（暗蓝色）
      roughness: 0.4,                       // 粗糙度
      metalness: 0.3                        // 金属度
    });
    const bodyMesh = new THREE.Mesh(bodyGeometry, bodyMaterial);
    bodyMesh.position.y = 0.25;             // 机身中心高度
    bodyMesh.castShadow = true;             // 投射阴影
    group.add(bodyMesh);

    // 2. 顶部球体（橙色装饰）
    const topGeometry = new THREE.CylinderGeometry(0.1, 0.1, 6, 4);
    const topMaterial = new THREE.MeshBasicMaterial({
      color: 0x889FF                         // 橙色
    });
    const topMesh = new THREE.Mesh(topGeometry, topMaterial);
    topMesh.position.y = 0.25;              // 与机身同高
    group.add(topMesh);

    // 3. 两侧翅膀（圆盘）
    const wingMaterial = new THREE.MeshStandardMaterial({
      color: 0x44AA5,                       // 深绿色
      emissive: 0x000A23,                   // 发光颜色
      side: THREE.DoubleSide,               // 双面渲染
      transparent: true,                    // 开启透明
      opacity: 0.7,                         // 透明度
      roughness: 0.3,
      metalness: 0.4
    });

    // 左翅膀
    const leftWingGeometry = new THREE.CircleGeometry(1, 0.3);
    const leftWingMesh = new THREE.Mesh(leftWingGeometry, wingMaterial);
    leftWingMesh.position.set(-0.4, 0.3, 0);  // 左侧位置
    leftWingMesh.rotation.z = 0.3;            // 初始角度
    leftWingMesh.name = "leftWing";           // 命名以便动画时识别
    group.add(leftWingMesh);

    // 右翅膀（克隆材质）
    const rightWingMesh = new THREE.Mesh(leftWingGeometry, wingMaterial.clone());
    rightWingMesh.position.set(0.4, 0.3, 0);   // 右侧位置
    rightWingMesh.rotation.z = -0.3;           // 初始角度（镜像）
    rightWingMesh.name = "rightWing";          // 命名以便动画时识别
    group.add(rightWingMesh);

    // 保存网格并添加到场景
    this.mesh = group;
    this.scene.add(this.mesh);
  }

  /**
   * 更新敌人状态
   * 调用父类update方法并添加翅膀扇动动画
   *
   * 逆向前原代码逻辑命名或类命名: `update`
   * @param {number} deltaTime - 时间增量（秒）
   * @param {PathManager} pathManager - 路径管理器对象
   */
  update(deltaTime, pathManager) {
    // 调用父类的update方法处理移动和血条更新
    super.update(deltaTime, pathManager);

    // 翅膀扇动动画
    if (this.mesh) {
      // 使用当前时间驱动正弦波动画
      const time = Date.now() * 0.01;

      // 遍历网格组,找到翅膀并应用旋转
      this.mesh.traverse((child) => {
        if (child.name === "leftWing") {
          // 左翅膀: 0.3 + sin(time) * 0.4
          // 产生 0.3 ~ 0.7 弧度的摆动
          child.rotation.z = 0.3 + Math.sin(time) * 0.4;
        } else if (child.name === "rightWing") {
          // 右翅膀: -0.3 - sin(time) * 0.4
          // 产生 -0.3 ~ -0.7 弧度的摆动（镜像）
          child.rotation.z = -0.3 - Math.sin(time) * 0.4;
        }
      });
    }
  }
}
