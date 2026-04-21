import Tower from './Tower.js';
import { TOWER, TOWER_STATS } from '../../config/GameConstants.js';
import SniperProjectile from '../projectiles/SniperProjectile.js';

/**
 * 狙击塔类
 *
 * 功能特性：
 * - 超远射程单体高伤塔，具有极低射速但超高伤害和射程
 * - 造型：八边形底座 + 长炮管身 + 可旋转头部组 + 瞄准镜 + 激光环
 * - 头部组可独立旋转瞄准（只旋转头部，不旋转底座）
 * - 升级时改变瞄准镜和光环的发光颜色
 *
 * 属性配置：
 * - 射程：10-15 单位（随等级提升，超远射程）
 * - 伤害：50-150 点（超高伤害）
 * - 射速：2.0-1.5 秒/次（极低射速）
 *
 * 逆向前原代码逻辑命名: `class x extends C`
 */
export default class SniperTower extends Tower {
  /**
   * 构造函数
   * @param {THREE.Scene} scene - Three.js 场景对象
   * @param {THREE.Vector3} gridPos - 网格位置
   * @param {number} level - 塔等级（0-2）
   */
  constructor(scene, gridPos, level) {
    // 调用父类构造函数，塔类型为 SNIPER
    super(scene, TOWER.TYPES.SNIPER, gridPos, level);
  }

  /**
   * 构建 3D 网格
   *
   * 造型结构：
   * - 八边形底座（圆柱体，8 边）
   * - 长炮管身（圆柱体）
   * - 发光环（圆环体）
   * - 可旋转头部组（包含瞄准镜、镜片、激光环）
   *
   * 逆向前原代码逻辑命名: `_buildMesh()`
   */
  _buildMesh() {
    // 创建主组对象
    const group = new THREE.Group();

    // 获取世界坐标位置
    const worldPos = this._getWorldPos();

    // 获取狙击塔配置数据
    const stats = TOWER_STATS[TOWER.TYPES.SNIPER];

    // ========== 创建八边形底座 ==========
    const baseGeometry = new THREE.CylinderGeometry(0.5, 0.7, 0.3, 8);
    const baseMaterial = new THREE.MeshStandardMaterial({
      color: 0x555500,         // 深黄色 (RGB: 85, 85, 0)
      roughness: 0.7,
      metalness: 0.15
    });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = 0.15;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    // ========== 创建长炮管身 ==========
    const barrelGeometry = new THREE.CylinderGeometry(0.15, 0.2, 1.5, 8);
    const barrelMaterial = new THREE.MeshStandardMaterial({
      color: 0x333333,         // 深灰色 (RGB: 51, 51, 51)
      roughness: 0.3,
      metalness: 0.8
    });
    const barrel = new THREE.Mesh(barrelGeometry, barrelMaterial);
    barrel.position.y = 1;
    barrel.castShadow = true;
    barrel.receiveShadow = true;
    group.add(barrel);

    // ========== 创建发光环 ==========
    const ringGeometry = new THREE.TorusGeometry(0.6, 0.04, 8, 32);
    const ringMaterial = new THREE.MeshStandardMaterial({
      color: 0xAAACCA,         // 浅蓝灰色 (RGB: 170, 172, 202)
      transparent: true,
      opacity: 0.5
    });
    const glowRing = new THREE.Mesh(ringGeometry, ringMaterial);
    glowRing.rotation.x = -Math.PI / 2;  // 旋转 -90 度放平
    glowRing.position.y = 0.31;
    group.add(glowRing);

    // 保存光环引用
    this.glowRing = glowRing;

    // ========== 创建可旋转头部组 ==========
    const headGroup = new THREE.Group();
    headGroup.position.y = 1.8;

    // --- 瞄准镜 ---
    const scopeGeometry = new THREE.CylinderGeometry(0.1, 0.1, 0.6, 8);
    scopeGeometry.rotateX(Math.PI / 2);  // 旋转 90 度
    const scopeMaterial = new THREE.MeshStandardMaterial({
      color: stats.color[0],
      emissive: stats.emissive[0],
      roughness: 0.4,
      metalness: 0.5,
      flatShading: true
    });
    const scope = new THREE.Mesh(scopeGeometry, scopeMaterial);
    scope.position.z = -0.3;
    scope.castShadow = true;
    headGroup.add(scope);

    // 保存瞄准镜材质引用
    this.scopeMat = scopeMaterial;

    // --- 镜片 ---
    const lensGeometry = new THREE.CylinderGeometry(0.08, 8, 6);
    const lensMaterial = new THREE.MeshStandardMaterial({
      color: 0xFFBFC4,         // 浅粉色 (RGB: 255, 191, 196)
      emissive: 0xFFAC32,      // 橙色发光 (RGB: 255, 172, 50)
      emissiveIntensity: 1,
      roughness: 0.3,
      metalness: 0.2
    });
    const lens = new THREE.Mesh(lensGeometry, lensMaterial);
    lens.position.z = -0.6;
    lens.castShadow = true;
    headGroup.add(lens);

    // 保存镜片材质引用
    this.lensMat = lensMaterial;

    // --- 激光环 ---
    const laserRingGeometry = new THREE.TorusGeometry(0.1, 0.02, 8, 16);
    const laserRingMaterial = new THREE.MeshStandardMaterial({
      color: 0x333333,         // 深灰色
      roughness: 0.3,
      metalness: 0.8
    });
    const laserRing = new THREE.Mesh(laserRingGeometry, laserRingMaterial);
    laserRing.position.z = -0.6;
    laserRing.castShadow = true;
    headGroup.add(laserRing);

    // 添加头部组到主组
    group.add(headGroup);

    // 保存头部组引用
    this.headGroup = headGroup;

    // 设置整个组的位置
    group.position.copy(worldPos);

    // 保存网格引用
    this.mesh = group;

    // 添加到场景
    this.scene.add(this.mesh);
  }

  /**
   * 瞄准目标（只旋转头部组）
   * @param {Enemy} target - 目标敌人
   *
   * 逆向前原代码逻辑命名: `_lookAtTarget(e)`
   */
  _lookAtTarget(target) {
    if (this.headGroup) {
      // 获取头部组的当前位置
      const headPos = new THREE.Vector3();
      this.headGroup.getWorldPosition(headPos);

      // 获取目标位置
      const targetPos = target.mesh.position.clone();
      targetPos.y = headPos.y;  // 保持同一高度，只水平旋转

      // 头部组朝向目标
      this.headGroup.lookAt(targetPos);
    }
  }

  /**
   * 开火方法
   * @param {Enemy} target - 目标敌人
   * @returns {SniperProjectile} 创建的狙击投射物
   *
   * 逆向前原代码逻辑命名: `_fire(e)`
   */
  _fire(target) {
    // 从塔的位置创建投射物起始位置
    const spawnPos = this.mesh.position.clone();
    spawnPos.y += 1.8;  // 从头部高度发射

    // 创建狙击投射物
    return new SniperProjectile(
      this.scene,
      spawnPos,
      target,
      this.damage,
      TOWER_STATS[TOWER.TYPES.SNIPER].projectileSpeed
    );
  }

  /**
   * 升级时更新视觉效果
   * - 改变瞄准镜颜色和发光
   * - 改变光环颜色
   * - 改变镜片发光颜色
   * - 遍历头部组所有网格，更新匹配的颜色
   *
   * 逆向前原代码逻辑命名: `_updateVisual()`
   */
  _updateVisual() {
    const stats = TOWER_STATS[TOWER.TYPES.SNIPER];
    const color = stats.color[this.level];
    const emissive = stats.emissive[this.level];

    // 更新瞄准镜颜色和发光
    if (this.scopeMat) {
      this.scopeMat.color.setHex(color);
      this.scopeMat.emissive.setHex(emissive);
    }

    // 更新光环颜色
    if (this.glowRing) {
      this.glowRing.material.color.setHex(color);
    }

    // 更新镜片发光颜色（固定为橙色）
    if (this.lensMat) {
      this.lensMat.emissive.setHex(0xFFAC32);
    }

    // 遍历头部组所有网格，更新匹配的颜色
    if (this.headGroup) {
      this.headGroup.traverse(mesh => {
        if (mesh.isMesh && mesh.material && mesh.material.color) {
          const currentColor = mesh.material.color.getHex();

          // 如果当前颜色匹配任何等级的配置颜色，则更新
          if (currentColor === stats.color[0] ||
              currentColor === stats.color[1] ||
              currentColor === stats.color[2]) {
            mesh.material.color.setHex(color);
          }

          // 更新发光颜色
          if (mesh.material.emissive) {
            const currentEmissive = mesh.material.emissive.getHex();

            if (currentEmissive === stats.emissive[0] ||
                currentEmissive === stats.emissive[1] ||
                currentEmissive === stats.emissive[2]) {
              mesh.material.emissive.setHex(emissive);
            }
          }
        }
      });
    }
  }
}
