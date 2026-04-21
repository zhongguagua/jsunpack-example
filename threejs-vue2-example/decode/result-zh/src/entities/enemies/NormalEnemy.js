import Enemy from '../Enemy.js';
import { ENEMY, ENEMY_STATS } from '../../config/GameConstants.js';
import * as THREE from 'three';

/**
 * 普通敌人类 - 继承自Enemy基类
 * 使用立方体+六面体+两侧手臂的造型
 * 具有中等HP和速度,是游戏中最基础的敌人类型
 *
 * 逆向前原代码逻辑命名或类命名: `class F`
 */
export default class NormalEnemy extends Enemy {
  /**
   * 构造函数
   * @param {THREE.Scene} scene - Three.js 场景对象
   * @param {number} multiplier - HP倍率,默认为1
   */
  constructor(scene, multiplier = 1) {
    // 获取普通敌人的基础属性配置
    const stats = ENEMY_STATS[ENEMY.TYPES.NORMAL];

    // 调用父类构造函数初始化敌人
    super(scene, {
      type: ENEMY.TYPES.NORMAL,           // 敌人类型: 普通
      hp: stats.baseHp * multiplier,      // HP = 基础HP * 倍率
      speed: stats.speed,                 // 移动速度
      reward: stats.reward,               // 击杀奖励
      size: stats.size,                   // 敌人大小
      color: stats.color,                 // 颜色
      flying: stats.flying                // 是否飞行
    });
  }

  /**
   * 构建3D网格模型
   * 造型结构:
   *   ┌─────┐
   *   │六面体│  ← 头部（六边形圆柱体）
   *  ──┴─────┴──
   *  │立方体身体│  ← 身体（立方体）
   *  │ ◉     ◉ │  ← 手臂（2个黄色小圆柱体）
   *  │ [手臂]   │  ← 手持武器（扁平立方体）
   *  └─────────┘
   *
   * 逆向前原代码逻辑命名或类命名: `_buildMesh`
   */
  _buildMesh() {
    // 创建一个组来容纳所有网格
    const group = new THREE.Group();

    // 1. 身体立方体
    const bodyGeometry = new THREE.BoxGeometry(0.5, 0.7, 0.4);
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: this.color,                    // 使用配置的颜色
      emissive: this.emissive || 0x440101,  // 发光颜色（暗红色）
      roughness: 0.6,                       // 粗糙度
      metalness: 0.2                        // 金属度
    });
    const bodyMesh = new THREE.Mesh(bodyGeometry, bodyMaterial);
    bodyMesh.position.y = 0.35;             // 身体中心高度
    bodyMesh.castShadow = true;             // 投射阴影
    group.add(bodyMesh);

    // 2. 头部六面体圆柱（六边形）
    const headGeometry = new THREE.CylinderGeometry(0.2, 0.2, 6, 4);
    const headMaterial = new THREE.MeshStandardMaterial({
      color: 0xDD44CC,                      // 黄色
      roughness: 0.7,
      metalness: 0.1
    });
    const headMesh = new THREE.Mesh(headGeometry, headMaterial);
    headMesh.position.y = 0.85;             // 头部在身体上方
    headMesh.castShadow = true;
    group.add(headMesh);

    // 3. 左手小圆柱体（手臂）
    const leftArmGeometry = new THREE.CylinderGeometry(0.05, 0.05, 6, 4);
    const armMaterial = new THREE.MeshBasicMaterial({
      color: 0xFF44CC                       // 金黄色
    });
    const leftArmMesh = new THREE.Mesh(leftArmGeometry, armMaterial);
    leftArmMesh.position.set(-0.08, 0.88, -0.18);  // 左侧位置
    group.add(leftArmMesh);

    // 4. 右手小圆柱体（手臂）
    const rightArmMesh = new THREE.Mesh(leftArmGeometry, armMaterial);
    rightArmMesh.position.set(0.08, 0.88, -0.18);   // 右侧位置
    group.add(rightArmMesh);

    // 5. 手持武器（扁平立方体）
    const weaponGeometry = new THREE.BoxGeometry(0.1, 0.5, 0.4);
    const weaponMaterial = new THREE.MeshStandardMaterial({
      color: 0x889898,                      // 蓝灰色
      roughness: 0.5,
      metalness: 0.3
    });
    const weaponMesh = new THREE.Mesh(weaponGeometry, weaponMaterial);
    weaponMesh.position.set(0.35, 0.35, 0); // 右侧手持位置
    weaponMesh.castShadow = true;
    group.add(weaponMesh);

    // 保存网格并添加到场景
    this.mesh = group;
    this.scene.add(this.mesh);
  }
}
