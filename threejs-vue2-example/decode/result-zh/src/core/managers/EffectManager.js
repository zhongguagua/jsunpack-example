import * as THREE from 'three';

/**
 * 特效管理器 - 负责创建和管理游戏视觉特效
 * 包括敌人死亡爆炸特效(彩色粒子+闪光环)、武器击中特效(不同武器类型的粒子效果)
 * 特效具有生命周期管理,会自动更新和销毁,并正确释放Three.js几何和材质资源
 *
 * 支持的特效类型:
 * - 爆炸特效 (explosion): 彩色粒子 + 火花粒子 + 闪光环
 * - 击中特效 (hit): 根据武器类型创建不同颜色的粒子
 * - 死亡特效 (death): 根据敌人颜色创建彩色粒子 + 闪光球
 * - 闪电特效 (lightning): 闪电链效果（发光+核心双线）
 *
 * 逆向前原代码逻辑命名或类命名: `class B`
 */
export default class EffectManager {
  /**
   * 构造函数
   * @param {THREE.Scene} scene - Three.js 场景对象
   */
  constructor(scene) {
    this.scene = scene;
    this.effects = [];  // 特效数组,存储所有活跃的特效
  }

  /**
   * 清理单个特效的所有Three.js资源
   * 包括几何体、材质、以及附加的 glowMesh、ringMesh、flashSphere
   *
   * 逆向前原代码逻辑命名或类命名: `_disposeEffect`
   * @param {Object} effect - 特效对象
   */
  _disposeEffect(effect) {
    const mesh = effect.mesh;

    if (mesh) {
      // 如果是 Group 类型,遍历清理所有子对象
      if (mesh.isGroup) {
        mesh.traverse((child) => {
          if (child.geometry) {
            child.geometry.dispose();
          }
          if (child.material) {
            child.material.dispose();
          }
        });
      } else {
        // 单个网格,直接清理
        if (mesh.geometry) {
          mesh.geometry.dispose();
        }
        if (mesh.material) {
          mesh.material.dispose();
        }
      }
    }

    // 清理发光网格（闪电特效使用）
    if (effect.glowMesh) {
      if (effect.glowMesh.geometry) {
        effect.glowMesh.geometry.dispose();
      }
      if (effect.glowMesh.material) {
        effect.glowMesh.material.dispose();
      }
    }

    // 清理圆环网格（爆炸特效使用）
    if (effect.ringMesh) {
      if (effect.ringMesh.geometry) {
        effect.ringMesh.geometry.dispose();
      }
      if (effect.ringMesh.material) {
        effect.ringMesh.material.dispose();
      }
    }

    // 清理闪光球网格（死亡特效使用）
    if (effect.flashSphere) {
      if (effect.flashSphere.geometry) {
        effect.flashSphere.geometry.dispose();
      }
      if (effect.flashSphere.material) {
        effect.flashSphere.material.dispose();
      }
    }
  }

  /**
   * 创建爆炸特效
   * 包含3个部分:
   * 1. 彩色粒子爆炸（35个粒子，5种颜色）
   * 2. 火花粒子（15个粒子，金色）
   * 3. 闪光环（圆环几何体，快速扩散）
   *
   * 逆向前原代码逻辑命名或类命名: `createExplosion`
   * @param {THREE.Vector3} position - 爆炸位置
   * @param {string} enemyType - 敌人类型（未使用，保留参数）
   */
  createExplosion(position, enemyType) {
    // ========== 部分1: 彩色粒子爆炸 ==========
    const particleCount = 35;
    const explosionGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = [];
    const colors = new Float32Array(particleCount * 3);

    // 5种颜色: 橙色、红色、黄色、金色、橙色
    const colorPalette = [
      new THREE.Color(0xFF830),
      new THREE.Color(0xFF730),
      new THREE.Color(0xFF900),
      new THREE.Color(0xFF83),
      new THREE.Color(0xFF6D40)
    ];

    // 初始化粒子位置、速度和颜色
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = position.x;
      positions[i * 3 + 1] = position.y;
      positions[i * 3 + 2] = position.z;

      // 随机速度: X和Z轴 -5~5, Y轴 2~9
      velocities.push(
        (Math.random() - 0.5) * 10,  // X轴速度
        Math.random() * 7 + 2,        // Y轴速度（向上）
        (Math.random() - 0.5) * 10   // Z轴速度
      );

      // 随机选择颜色
      const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    explosionGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    explosionGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const explosionMaterial = new THREE.PointsMaterial({
      size: 0.35,
      transparent: true,
      opacity: 1,
      vertexColors: true,  // 启用顶点颜色
      sizeAttenuation: true  // 启用大小衰减
    });

    const explosionPoints = new THREE.Points(explosionGeometry, explosionMaterial);
    this.scene.add(explosionPoints);

    // 添加到特效数组
    this.effects.push({
      type: 'explosion',
      mesh: explosionPoints,
      velocities: velocities,
      life: 0.7,      // 当前生命周期
      maxLife: 0.7    // 最大生命周期
    });

    // ========== 部分2: 火花粒子 ==========
    const sparkCount = 15;
    const sparkGeometry = new THREE.BufferGeometry();
    const sparkPositions = new Float32Array(sparkCount * 3);
    const sparkVelocities = [];

    for (let i = 0; i < sparkCount; i++) {
      sparkPositions[i * 3] = position.x;
      sparkPositions[i * 3 + 1] = position.y + 0.2;  // 稍微抬高
      sparkPositions[i * 3 + 2] = position.z;

      // 更大的随机速度
      sparkVelocities.push(
        (Math.random() - 0.5) * 12,
        Math.random() * 9 + 3,
        (Math.random() - 0.5) * 12
      );
    }

    sparkGeometry.setAttribute('position', new THREE.Float32BufferAttribute(sparkPositions, 3));

    const sparkMaterial = new THREE.PointsMaterial({
      color: 0xFF9E64,  // 金色
      size: 0.18,
      transparent: true,
      opacity: 0.9,
      sizeAttenuation: true
    });

    const sparkPoints = new THREE.Points(sparkGeometry, sparkMaterial);
    this.scene.add(sparkPoints);

    this.effects.push({
      type: 'explosion',
      mesh: sparkPoints,
      velocities: sparkVelocities,
      life: 0.5,
      maxLife: 0.5
    });

    // ========== 部分3: 闪光环 ==========
    const ringGeometry = new THREE.TorusGeometry(0.3, 0.08, 8, 24);
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0xFF9ECC,  // 金色
      transparent: true,
      opacity: 0.9
    });
    const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial);
    ringMesh.position.copy(position);
    ringMesh.position.y += 0.3;  // 抬高到爆炸中心
    ringMesh.rotation.x = Math.PI / 2;  // 旋转90度,使其水平
    this.scene.add(ringMesh);

    this.effects.push({
      type: 'flashRing',
      mesh: ringMesh,
      life: 0.5,
      maxLife: 0.5
    });
  }

  /**
   * 创建击中特效
   * 根据武器类型创建不同颜色和粒子数的击中特效
   *
   * 武器类型映射:
   * - arrow (箭塔): 浅红色 (0xCC6666), 12个粒子
   * - cannon (炮塔): 橙色 (0xFF9983), 18个粒子
   * - ice (冰塔): 蓝色 (0x669FFF), 12个粒子
   * - lightning (闪电塔): 黄色 (0xFF9914), 9个粒子
   * - sniper (狙击塔): 粉红色 (0xFF99A6), 8个粒子
   * - 默认: 白色 (0xFFFFFF), 12个粒子
   *
   * 逆向前原代码逻辑命名或类命名: `createHitEffect`
   * @param {THREE.Vector3} position - 击中位置
   * @param {string} weaponType - 武器类型
   */
  createHitEffect(position, weaponType) {
    // 根据武器类型设置颜色和粒子数
    let color = 0xFFFFFF;  // 默认白色
    let particleCount = 12;  // 默认粒子数

    switch (weaponType) {
      case 'arrow':
        color = 0xCC6666;  // 浅红色
        particleCount = 12;
        break;
      case 'cannon':
        color = 0xFF9983;  // 橙色
        particleCount = 18;
        break;
      case 'ice':
        color = 0x669FFF;  // 蓝色
        particleCount = 12;
        break;
      case 'lightning':
        color = 0xFF9914;  // 黄色
        particleCount = 9;
        break;
      case 'sniper':
        color = 0xFF99A6;  // 粉红色
        particleCount = 8;
        break;
    }

    // 创建粒子几何体
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = [];

    // 初始化粒子位置和速度
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = position.x;
      positions[i * 3 + 1] = position.y;
      positions[i * 3 + 2] = position.z;

      // 随机速度: X和Z轴 -3~3, Y轴 1~5
      velocities.push(
        (Math.random() - 0.5) * 6,
        Math.random() * 4 + 1,
        (Math.random() - 0.5) * 6
      );
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: color,
      size: 0.25,
      transparent: true,
      opacity: 1,
      sizeAttenuation: true
    });

    const points = new THREE.Points(geometry, material);
    this.scene.add(points);

    // 添加到特效数组
    this.effects.push({
      type: 'hit',
      mesh: points,
      velocities: velocities,
      life: 0.4,
      maxLife: 0.4
    });
  }

  /**
   * 创建死亡特效
   * 根据敌人的颜色创建彩色粒子爆炸和闪光球
   *
   * 逆向前原代码逻辑命名或类命名: `createDeathEffect`
   * @param {Enemy} enemy - 死亡的敌人对象
   */
  createDeathEffect(enemy) {
    const particleCount = 25;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = [];
    const colors = new Float32Array(particleCount * 3);

    // 获取敌人颜色并转换为HSL
    const baseColor = new THREE.Color(enemy.color || 0xFF99A6);
    const hsl = {};
    baseColor.getHSL(hsl);

    // 创建基于敌人颜色的粒子（带有随机变化）
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = enemy.mesh.position.x;
      positions[i * 3 + 1] = enemy.mesh.position.y + 0.5;  // 抬高到敌人中心
      positions[i * 3 + 2] = enemy.mesh.position.z;

      // 随机速度
      velocities.push(
        (Math.random() - 0.5) * 7,
        Math.random() * 6 + 2,
        (Math.random() - 0.5) * 7
      );

      // 基于敌人颜色,带有色相、饱和度、亮度的随机变化
      const particleColor = new THREE.Color();
      particleColor.setHSL(
        (hsl.h + (Math.random() - 0.5) * 0.1 + 1) % 1,  // 色相变化 ±5%
        Math.min(1, hsl.s + (Math.random() - 0.5) * 0.2),  // 饱和度变化
        Math.min(1, Math.max(0, hsl.l + (Math.random() - 0.5) * 0.3))  // 亮度变化
      );

      colors[i * 3] = particleColor.r;
      colors[i * 3 + 1] = particleColor.g;
      colors[i * 3 + 2] = particleColor.b;
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.35,
      transparent: true,
      opacity: 1,
      vertexColors: true,
      sizeAttenuation: true
    });

    const points = new THREE.Points(geometry, material);
    this.scene.add(points);

    this.effects.push({
      type: 'death',
      mesh: points,
      velocities: velocities,
      life: 0.8,
      maxLife: 0.8
    });

    // 创建闪光球
    const sphereGeometry = new THREE.CylinderGeometry(0.4, 0.4, 12, 8);
    const sphereMaterial = new THREE.MeshBasicMaterial({
      color: 0xFFFFFF,
      transparent: true,
      opacity: 0.7
    });
    const sphereMesh = new THREE.Mesh(sphereGeometry, sphereMaterial);
    sphereMesh.position.copy(enemy.mesh.position);
    sphereMesh.position.y += 0.5;
    this.scene.add(sphereMesh);

    this.effects.push({
      type: 'flashSphere',
      mesh: sphereMesh,
      life: 0.3,
      maxLife: 0.3
    });
  }

  /**
   * 创建闪电特效
   * 创建带有发光效果的闪电链,包含核心亮线和外围发光线
   *
   * 逆向前原代码逻辑命名或类命名: `createLightningBolt`
   * @param {THREE.Vector3} start - 起点
   * @param {THREE.Vector3} end - 终点
   */
  createLightningBolt(start, end) {
    const segments = 12;  // 闪电段数
    const offset = 1.2;   // 随机偏移量
    const points = [];

    // 生成带随机偏移的点,创建锯齿状闪电
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      // 首尾点不偏移,中间点随机偏移
      const randomOffset = (i > 0 && i < segments) ? (Math.random() - 0.5) * offset : 0;

      const x = start.x + (end.x - start.x) * t + randomOffset;
      const y = start.y + (end.y - start.y) * t + randomOffset;
      const z = start.z + (end.z - start.z) * t + randomOffset;

      points.push(new THREE.Vector3(x, y, z));
    }

    // 创建发光线（外围,较粗,透明度低）
    const glowGeometry = new THREE.BufferGeometry().setFromPoints(points);
    const glowMaterial = new THREE.LineBasicMaterial({
      color: 0xFF99A,  // 淡黄色
      transparent: true,
      opacity: 0.35
    });
    const glowLine = new THREE.Line(glowGeometry, glowMaterial);
    this.scene.add(glowLine);

    // 创建核心线（亮线,不透明）
    const coreGeometry = new THREE.BufferGeometry().setFromPoints(points);
    const coreMaterial = new THREE.LineBasicMaterial({
      color: 0xFF9914,  // 黄色
      transparent: true,
      opacity: 1
    });
    const coreLine = new THREE.Line(coreGeometry, coreMaterial);
    this.scene.add(coreLine);

    this.effects.push({
      type: 'lightning',
      mesh: coreLine,
      glowMesh: glowLine,  // 保存发光网格引用
      life: 0.2,
      maxLife: 0.2
    });
  }

  /**
   * 更新所有特效状态
   * 处理粒子移动、重力、透明度衰减、缩放动画等
   * 自动移除生命周期结束的特效并清理资源
   *
   * 逆向前原代码逻辑命名或类命名: `update`
   * @param {number} deltaTime - 时间增量（秒）
   */
  update(deltaTime) {
    // 从后向前遍历,方便删除元素
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const effect = this.effects[i];

      // 减少生命周期
      effect.life -= deltaTime;

      // 如果生命周期结束,移除特效
      if (effect.life <= 0) {
        this.scene.remove(effect.mesh);

        // 移除附加的网格
        if (effect.glowMesh) {
          this.scene.remove(effect.glowMesh);
        }
        if (effect.ringMesh) {
          this.scene.remove(effect.ringMesh);
        }
        if (effect.flashSphere) {
          this.scene.remove(effect.flashSphere);
        }

        // 清理资源
        this._disposeEffect(effect);

        // 从数组中移除
        this.effects.splice(i, 1);
        continue;
      }

      // 计算生命周期进度 (0 = 开始, 1 = 结束)
      const progress = 1 - effect.life / effect.maxLife;

      // ========== 粒子类特效（爆炸、击中、死亡）==========
      if (effect.type === 'explosion' || effect.type === 'hit' || effect.type === 'death') {
        const positions = effect.mesh.geometry.attributes.position.array;

        // 更新每个粒子的位置
        for (let j = 0; j < positions.length / 3; j++) {
          // 应用速度
          positions[j * 3] += effect.velocities[j * 3] * deltaTime;       // X轴
          positions[j * 3 + 1] += effect.velocities[j * 3 + 1] * deltaTime; // Y轴
          positions[j * 3 + 2] += effect.velocities[j * 3 + 2] * deltaTime; // Z轴

          // 应用重力（Y轴速度减少）
          effect.velocities[j * 3 + 1] -= deltaTime * 15;
        }

        // 标记位置属性需要更新
        effect.mesh.geometry.attributes.position.needsUpdate = true;

        // 透明度随生命周期衰减
        effect.mesh.material.opacity = 1 - progress;
      }

      // ========== 闪光环特效 ==========
      if (effect.type === 'flashRing') {
        // 扩散缩放: 1 + progress * 4
        const scale = 1 + progress * 4;
        effect.mesh.scale.set(scale, scale, scale);

        // 透明度衰减
        effect.mesh.material.opacity = Math.max(0, (1 - progress) * 0.9);
      }

      // ========== 闪光球特效 ==========
      if (effect.type === 'flashSphere') {
        // 扩散缩放: 1 + progress * 2
        const scale = 1 + progress * 2;
        effect.mesh.scale.set(scale, scale, scale);

        // 透明度衰减
        effect.mesh.material.opacity = Math.max(0, (1 - progress) * 0.7);
      }

      // ========== 闪电特效 ==========
      if (effect.type === 'lightning') {
        // 透明度随生命周期衰减
        const lifeRatio = effect.life / effect.maxLife;
        effect.mesh.material.opacity = lifeRatio;

        // 发光线透明度也衰减
        if (effect.glowMesh) {
          effect.glowMesh.material.opacity = lifeRatio * 0.35;
        }
      }
    }
  }

  /**
   * 清理所有特效
   * 移除所有特效并清理资源,通常在游戏结束时调用
   *
   * 逆向前原代码逻辑命名或类命名: `clear`
   */
  clear() {
    // 遍历所有特效并清理
    this.effects.forEach((effect) => {
      this.scene.remove(effect.mesh);

      if (effect.glowMesh) {
        this.scene.remove(effect.glowMesh);
      }
      if (effect.ringMesh) {
        this.scene.remove(effect.ringMesh);
      }
      if (effect.flashSphere) {
        this.scene.remove(effect.flashSphere);
      }

      this._disposeEffect(effect);
    });

    // 清空特效数组
    this.effects = [];
  }
}
