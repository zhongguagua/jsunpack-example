import Enemy from '../Enemy.js';
import { ENEMY, ENEMY_STATS } from '../../config/GameConstants.js';
import * as THREE from 'three';

/**
 * 快速敌人类 - 继承自Enemy基类
 * 使用圆锥体身体+尾部光环+三根触须的造型
 * 具有低HP但高速度,造型呈现类似外星昆虫的形态
 *
 * 逆向前原代码逻辑命名或类命名: `class D`
 */
export default class FastEnemy extends Enemy {
  /**
   * 构造函数
   * @param {THREE.Scene} scene - Three.js 场景对象
   * @param {number} multiplier - HP倍率,默认为1
   */
  constructor(scene, multiplier = 1) {
    // 获取快速敌人的基础属性配置
    const stats = ENEMY_STATS[ENEMY.TYPES.FAST];

    // 调用父类构造函数初始化敌人
    super(scene, {
      type: ENEMY.TYPES.FAST,               // 敌人类型: 快速
      hp: stats.baseHp * multiplier,        // HP = 基础HP * 倍率
      speed: stats.speed,                   // 移动速度（高）
      reward: stats.reward,                 // 击杀奖励
      size: stats.size,                     // 敌人大小
      color: stats.color,                   // 颜色
      flying: stats.flying                  // 是否飞行
    });
  }

  /**
   * 构建3D网格模型
   * 造型结构:
   *       ╱╲
   *      ╱圆锥╲   ← 身体（圆锥体，尾部朝下）
   *     ────────
   *   ┌────┐┌────┐  ← 触须（3 根半透明立方体）
   *   │触须││触须│
   *   └────┘└────┘
   *
   * 逆向前原代码逻辑命名或类命名: `_buildMesh`
   */
  _buildMesh() {
    // 创建一个组来容纳所有网格
    const group = new THREE.Group();

    // 1. 身体圆锥体（尖端朝上）
    const bodyGeometry = new THREE.ConeGeometry(0.25, 0.8, 6);
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: this.color,                    // 使用配置的颜色
      emissive: this.emissive || 0x440400,  // 发光颜色（暗橙色）
      roughness: 0.5,                       // 粗糙度
      metalness: 0.2                        // 金属度
    });
    const bodyMesh = new THREE.Mesh(bodyGeometry, bodyMaterial);
    bodyMesh.position.y = 0.4;              // 身体中心高度
    bodyMesh.castShadow = true;             // 投射阴影
    group.add(bodyMesh);

    // 2. 尾部光环（倒置圆锥体，透明）
    const tailGeometry = new THREE.ConeGeometry(0.15, 0.5, 4);
    const tailMaterial = new THREE.MeshBasicMaterial({
      color: 0xFF94CC,                      // 橙色
      transparent: true,                    // 开启透明
      opacity: 0.6                          // 透明度
    });
    const tailMesh = new THREE.Mesh(tailGeometry, tailMaterial);
    tailMesh.position.y = 0.15;             // 尾部在身体下方
    tailMesh.rotation.x = Math.PI;          // 倒置（180度）
    group.add(tailMesh);

    // 3. 三根触须（半透明扁平立方体）
    const tentacleMaterial = new THREE.MeshBasicMaterial({
      color: 0xFFE66,                       // 浅橙色
      transparent: true,
      opacity: 0.4
    });

    // 第一根触须（左侧）
    const tentacle1Geometry = new THREE.BoxGeometry(0.04, 0.02, 0.6);
    const tentacle1Mesh = new THREE.Mesh(tentacle1Geometry, tentacleMaterial);
    tentacle1Mesh.position.set(-0.1, 0.35, 0.3);
    group.add(tentacle1Mesh);

    // 第二根触须（右侧）
    const tentacle2Geometry = new THREE.BoxGeometry(0.04, 0.02, 0.5);
    const tentacle2Mesh = new THREE.Mesh(tentacle2Geometry, tentacleMaterial);
    tentacle2Mesh.position.set(0.1, 0.45, 0.25);
    group.add(tentacle2Mesh);

    // 第三根触须（中间）
    const tentacle3Geometry = new THREE.BoxGeometry(0.04, 0.02, 0.4);
    const tentacle3Mesh = new THREE.Mesh(tentacle3Geometry, tentacleMaterial);
    tentacle3Mesh.position.set(0, 0.3, 0.35);
    group.add(tentacle3Mesh);

    // 保存网格并添加到场景
    this.mesh = group;
    this.scene.add(this.mesh);
  }
}
