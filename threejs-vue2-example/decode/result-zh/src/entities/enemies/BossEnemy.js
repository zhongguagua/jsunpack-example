import Enemy from '../Enemy.js';
import { ENEMY, ENEMY_STATS } from '../../config/GameConstants.js';
import * as THREE from 'three';

/**
 * BOSS敌人类 - 继承自Enemy基类
 * 使用超大型立方体身体+胸口核心+双臂+双层光环 aura 的造型
 * 具有超高HP和特殊光环脉冲动画,是游戏的最终BOSS
 *
 * 逆向前原代码逻辑命名或类命名: `class z`
 */
export default class BossEnemy extends Enemy {
  /**
   * 构造函数
   * @param {THREE.Scene} scene - Three.js 场景对象
   * @param {number} multiplier - HP倍率,默认为1
   */
  constructor(scene, multiplier = 1) {
    // 获取BOSS敌人的基础属性配置
    const stats = ENEMY_STATS[ENEMY.TYPES.BOSS];

    // 调用父类构造函数初始化敌人
    super(scene, {
      type: ENEMY.TYPES.BOSS,               // 敌人类型: BOSS
      hp: stats.baseHp * multiplier,        // HP = 基础HP * 倍率（超高HP）
      speed: stats.speed,                   // 移动速度
      reward: stats.reward,                 // 击杀奖励
      size: stats.size,                     // 敌人大小
      color: stats.color,                   // 颜色
      flying: stats.flying                  // 是否飞行
    });
  }

  /**
   * 构建3D网格模型
   * 造型结构:
   *         ╱════╲
   *        ╱ 外光环 ╲  ← 外层光环（16 边圆柱体，脉冲动画）
   *       ╱─────────╲
   *      ╱  内光环   ╲  ← 内层光环（12 边圆柱体，脉冲动画）
   *     ┌─────────────┐
   *     │  ┌─────┐    │
   *     │  │核心 │    │  ← 胸口核心（球体，金色，命名为 "chestCore"）
   *     │  └─────┘    │
   *   ──┴─────────────┴──
   *   │   超大立方体   │  ← 身体（1.4 x 1.4 x 1.2）
   *   │ ◇           ◇ │  ← 双臂（2 个圆锥体，金色）
   *   │ ┌─┐       ┌─┐ │  ← 侧臂（2 个小立方体）
   *   │ │光环│   │光环│ │  ← 手部光环（2 个小圆柱体，金色）
   *   └───────────────┘
   *
   * 逆向前原代码逻辑命名或类命名: `_buildMesh`
   */
  _buildMesh() {
    // 创建一个组来容纳所有网格
    const group = new THREE.Group();

    // 1. 超大立方体身体
    const bodyGeometry = new THREE.BoxGeometry(1.4, 1.4, 1.2);
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: this.color,                    // 使用配置的颜色
      emissive: this.emissive || 0x440001,  // 发光颜色（暗紫色）
      roughness: 0.5,                       // 粗糙度
      metalness: 0.3                        // 金属度
    });
    const bodyMesh = new THREE.Mesh(bodyGeometry, bodyMaterial);
    bodyMesh.position.y = 0.9;              // 身体中心高度
    bodyMesh.castShadow = true;             // 投射阴影
    group.add(bodyMesh);

    // 2. 胸口核心球体（金色发光核心）
    const coreGeometry = new THREE.SphereGeometry(0.2, 0);
    const coreMaterial = new THREE.MeshBasicMaterial({
      color: 0xFF6D40                       // 金色
    });
    const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
    coreMesh.position.set(0, 0.9, -0.6);    // 胸口位置
    coreMesh.name = "chestCore";            // 命名以便识别
    group.add(coreMesh);

    // 3. 双臂圆锥体（金橙色）
    const armGeometry = new THREE.ConeGeometry(0.15, 0.6, 4);
    const armMaterial = new THREE.MeshStandardMaterial({
      color: 0xCC933,                       // 金橙色
      emissive: 0x33200,                    // 发光颜色
      roughness: 0.4,
      metalness: 0.6
    });

    // 左臂
    const leftArmMesh = new THREE.Mesh(armGeometry, armMaterial);
    leftArmMesh.position.set(-0.4, 1.9, 0); // 左上位置
    leftArmMesh.rotation.z = 0.3;           // 向外倾斜
    leftArmMesh.castShadow = true;
    group.add(leftArmMesh);

    // 右臂
    const rightArmMesh = new THREE.Mesh(armGeometry, armMaterial);
    rightArmMesh.position.set(0.4, 1.9, 0);  // 右上位置
    rightArmMesh.rotation.z = -0.3;          // 向外倾斜（镜像）
    rightArmMesh.castShadow = true;
    group.add(rightArmMesh);

    // 4. 手部光环圆柱体（金色）
    const handAuraGeometry = new THREE.CylinderGeometry(0.12, 0.12, 6, 4);
    const handAuraMaterial = new THREE.MeshBasicMaterial({
      color: 0xFF600                         // 金色
    });

    // 左手光环
    const leftHandAuraMesh = new THREE.Mesh(handAuraGeometry, handAuraMaterial);
    leftHandAuraMesh.position.set(-0.3, 1.2, -0.6);  // 左手位置
    group.add(leftHandAuraMesh);

    // 右手光环
    const rightHandAuraMesh = new THREE.Mesh(handAuraGeometry, handAuraMaterial);
    rightHandAuraMesh.position.set(0.3, 1.2, -0.6);   // 右手位置
    group.add(rightHandAuraMesh);

    // 5. 侧臂小立方体（棕色）
    const sideArmGeometry = new THREE.BoxGeometry(0.4, 0.4, 0.4);
    const sideArmMaterial = new THREE.MeshStandardMaterial({
      color: 0x66222,                       // 棕色
      roughness: 0.6,
      metalness: 0.3
    });

    // 左侧臂
    const leftSideArmMesh = new THREE.Mesh(sideArmGeometry, sideArmMaterial);
    leftSideArmMesh.position.set(-0.9, 1.2, 0);  // 左侧位置
    leftSideArmMesh.castShadow = true;
    group.add(leftSideArmMesh);

    // 右侧臂
    const rightSideArmMesh = new THREE.Mesh(sideArmGeometry, sideArmMaterial);
    rightSideArmMesh.position.set(0.9, 1.2, 0);   // 右侧位置
    rightSideArmMesh.castShadow = true;
    group.add(rightSideArmMesh);

    // 6. 外层光环圆柱体（16 边，透明）
    const outerAuraGeometry = new THREE.CylinderGeometry(1.5, 1.5, 16, 12);
    const outerAuraMaterial = new THREE.MeshBasicMaterial({
      color: 0xFF600,                       // 金色
      transparent: true,                    // 开启透明
      opacity: 0.1,                         // 透明度
      side: THREE.BackSide                  // 背面渲染
    });
    const outerAuraMesh = new THREE.Mesh(outerAuraGeometry, outerAuraMaterial);
    outerAuraMesh.position.y = 0.9;         // 与身体同高
    outerAuraMesh.name = "outerAura";       // 命名以便识别
    group.add(outerAuraMesh);

    // 7. 内层光环圆柱体（12 边，透明）
    const innerAuraGeometry = new THREE.CylinderGeometry(1, 1, 12, 8);
    const innerAuraMaterial = new THREE.MeshBasicMaterial({
      color: 0xFF6D40,                      // 金色
      transparent: true,                    // 开启透明
      opacity: 0.08,                        // 透明度
      side: THREE.BackSide                  // 背面渲染
    });
    const innerAuraMesh = new THREE.Mesh(innerAuraGeometry, innerAuraMaterial);
    innerAuraMesh.position.y = 0.9;         // 与身体同高
    innerAuraMesh.name = "innerAura";       // 命名以便动画时识别
    group.add(innerAuraMesh);

    // 保存网格并添加到场景
    this.mesh = group;
    this.scene.add(this.mesh);
  }

  /**
   * 更新敌人状态
   * 调用父类update方法并添加光环脉冲动画
   *
   * 逆向前原代码逻辑命名或类命名: `update`
   * @param {number} deltaTime - 时间增量（秒）
   * @param {PathManager} pathManager - 路径管理器对象
   */
  update(deltaTime, pathManager) {
    // 调用父类的update方法处理移动和血条更新
    super.update(deltaTime, pathManager);

    // 光环脉冲动画
    if (this.mesh) {
      // 使用当前时间驱动正弦波动画（较慢的频率）
      const time = Date.now() * 0.003;

      // 遍历网格组,找到内光环并应用脉冲效果
      this.mesh.traverse((child) => {
        if (child.name === "innerAura") {
          // 缩放脉冲: 1 + sin(time) * 0.15
          // 产生 0.85 ~ 1.15 倍的缩放
          const scale = 1 + Math.sin(time) * 0.15;
          child.scale.set(scale, scale, scale);

          // 透明度脉冲: 0.05 + sin(time) * 0.03
          // 产生 0.02 ~ 0.08 的透明度变化
          child.material.opacity = 0.05 + Math.sin(time) * 0.03;
        }
      });
    }
  }
}
