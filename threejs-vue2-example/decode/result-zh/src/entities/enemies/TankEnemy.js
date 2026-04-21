import Enemy from '../Enemy.js';
import { ENEMY, ENEMY_STATS } from '../../config/GameConstants.js';
import * as THREE from 'three';

/**
 * 坦克敌人类 - 继承自Enemy基类
 * 使用大型立方体底座+顶部圆柱+四面体炮塔+两侧炮管的造型
 * 具有高HP但低速度,是游戏中血量最高的普通敌人
 *
 * 逆向前原代码逻辑命名或类命名: `class Y`
 */
export default class TankEnemy extends Enemy {
  /**
   * 构造函数
   * @param {THREE.Scene} scene - Three.js 场景对象
   * @param {number} multiplier - HP倍率,默认为1
   */
  constructor(scene, multiplier = 1) {
    // 获取坦克敌人的基础属性配置
    const stats = ENEMY_STATS[ENEMY.TYPES.TANK];

    // 调用父类构造函数初始化敌人
    super(scene, {
      type: ENEMY.TYPES.TANK,               // 敌人类型: 坦克
      hp: stats.baseHp * multiplier,        // HP = 基础HP * 倍率（高HP）
      speed: stats.speed,                   // 移动速度（低）
      reward: stats.reward,                 // 击杀奖励
      size: stats.size,                     // 敌人大小
      color: stats.color,                   // 颜色
      flying: stats.flying                  // 是否飞行
    });
  }

  /**
   * 构建3D网格模型
   * 造型结构:
   *       ┌─────┐
   *       │圆柱体│  ← 炮塔（圆柱体）
   *      ╱┌───┐╲
   *     │ │目标│  │  ← 四面体炮口（圆锥体）
   *    ──┴─────┴───
   *   │───────────│  ← 大型立方体底座
   *   │  ◉     ◉  │  ← 两侧炮管（2 个圆锥体）
   *   └───────────┘
   *
   * 逆向前原代码逻辑命名或类命名: `_buildMesh`
   */
  _buildMesh() {
    // 创建一个组来容纳所有网格
    const group = new THREE.Group();

    // 1. 大型立方体底座
    const baseGeometry = new THREE.BoxGeometry(0.9, 0.7, 0.7);
    const baseMaterial = new THREE.MeshStandardMaterial({
      color: this.color,                    // 使用配置的颜色
      emissive: this.emissive || 0x221100,  // 发光颜色（暗棕色）
      roughness: 0.7,                       // 粗糙度
      metalness: 0.3                        // 金属度
    });
    const baseMesh = new THREE.Mesh(baseGeometry, baseMaterial);
    baseMesh.position.y = 0.55;             // 底座中心高度
    baseMesh.castShadow = true;             // 投射阴影
    group.add(baseMesh);

    // 2. 顶部立方体（炮塔座）
    const topBaseMaterial = new THREE.MeshStandardMaterial({
      color: 0x66666,                       // 深灰色
      roughness: 0.6,
      metalness: 0.5
    });
    const topBaseGeometry = new THREE.BoxGeometry(1, 0.3, 0.8);
    const topBaseMesh = new THREE.Mesh(topBaseGeometry, topBaseMaterial);
    topBaseMesh.position.y = 0.95;          // 顶部在底座上方
    topBaseMesh.castShadow = true;
    group.add(topBaseMesh);

    // 3. 炮塔圆柱体
    const turretGeometry = new THREE.CylinderGeometry(0.3, 0.3, 6, 4);
    const turretMaterial = new THREE.MeshStandardMaterial({
      color: 0x55555,                       // 灰色
      roughness: 0.5,
      metalness: 0.4
    });
    const turretMesh = new THREE.Mesh(turretGeometry, turretMaterial);
    turretMesh.position.y = 1.15;           // 炮塔在顶部上方
    turretMesh.castShadow = true;
    group.add(turretMesh);

    // 4. 炮口四面体（圆锥体）
    const barrelGeometry = new THREE.BoxGeometry(0.25, 0.05, 0.05);
    const barrelMaterial = new THREE.MeshBasicMaterial({
      color: 0xFF777                         // 橙色
    });
    const barrelMesh = new THREE.Mesh(barrelGeometry, barrelMaterial);
    barrelMesh.position.set(0, 1.15, -0.3); // 炮口在炮塔前方
    group.add(barrelMesh);

    // 5. 左侧炮管（圆锥体）
    const leftCannonGeometry = new THREE.ConeGeometry(0.08, 0.3, 4);
    const cannonMaterial = new THREE.MeshStandardMaterial({
      color: 0x55555,                       // 灰色
      roughness: 0.5,
      metalness: 0.4
    });
    const leftCannonMesh = new THREE.Mesh(leftCannonGeometry, cannonMaterial);
    leftCannonMesh.position.set(-0.55, 1.1, 0);  // 左侧位置
    leftCannonMesh.castShadow = true;
    group.add(leftCannonMesh);

    // 6. 右侧炮管（圆锥体）
    const rightCannonMesh = new THREE.Mesh(leftCannonGeometry, cannonMaterial);
    rightCannonMesh.position.set(0.55, 1.1, 0);   // 右侧位置
    rightCannonMesh.castShadow = true;
    group.add(rightCannonMesh);

    // 保存网格并添加到场景
    this.mesh = group;
    this.scene.add(this.mesh);
  }
}
