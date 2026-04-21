/**
 * 敌人类
 *
 * 功能特性：
 * - 定义所有敌人的核心行为
 * - 生命值管理（HP、最大 HP）
 * - 移动路径跟随（基于路径管理器的位置和方向）
 * - 速度控制（基础速度、减速效果）
 * - 减速效果处理（减速因子、持续时间）
 * - 飞行高度支持（飞行敌人可飞越障碍）
 * - 血条显示（Canvas 纹理 + Sprite）
 * - 伤害承受（扣血、死亡判定）
 * - 资源清理（销毁网格、材质、纹理）
 *
 * 敌人类型（通过 type 参数区分）：
 * - NORMAL: 普通敌人（平衡型）
 * - FAST: 快速敌人（高速度低血量）
 * - TANK: 坦克敌人（高血量低速度）
 * - FLYING: 飞行敌人（可飞越障碍）
 * - BOSS: BOSS 敌人（超高血量和奖励）
 *
 * 逆向前原代码逻辑命名: `class W`
 */
export default class Enemy {
  /**
   * 构造函数
   * @param {THREE.Scene} scene - Three.js 场景对象
   * @param {Object} config - 敌人配置对象
   * @param {string} config.type - 敌人类型
   * @param {number} config.hp - 生命值
   * @param {number} config.speed - 移动速度
   * @param {number} config.reward - 击杀奖励
   * @param {number} config.size - 敌人大小
   * @param {number} config.color - 颜色（十六进制）
   * @param {number} [config.emissive=0] - 发光颜色（十六进制）
   * @param {boolean} [config.flying=false] - 是否飞行
   * @param {number} [config.flyHeight=0] - 飞行高度
   *
   * 逆向前原代码逻辑命名: `constructor(e, t)`
   */
  constructor(scene, config) {
    this.scene = scene;

    // ========== 基本信息 ==========
    this.type = config.type;
    this.hp = config.hp;
    this.maxHp = config.hp;
    this.speed = config.speed;
    this.baseSpeed = config.speed;
    this.reward = config.reward;
    this.size = config.size;
    this.color = config.color;
    this.emissive = config.emissive || 0;
    this.flying = config.flying || false;
    this.flyHeight = config.flyHeight || 0;

    // ========== 状态标志 ==========
    this.distanceTraveled = 0;    // 已行走距离
    this.reachedEnd = false;      // 是否到达终点
    this.isDead = false;          // 是否死亡

    // ========== 减速效果 ==========
    this.slowFactor = 1;          // 减速因子（1.0 = 无减速，0.5 = 50% 减速）
    this.slowTimer = 0;           // 减速持续时间（秒）

    // ========== 3D 对象引用 ==========
    this.mesh = null;             // 3D 网格
    this.hpSprite = null;         // 血条精灵
    this.hpCanvas = null;         // 血条 Canvas
    this.hpTexture = null;        // 血条纹理

    // ========== 构建 3D 对象 ==========
    this._buildMesh();
    this._buildHpBar();
  }

  /**
   * 构建 3D 网格
   * - 使用立方体几何（BoxGeometry）
   * - 应用标准材质（MeshStandardMaterial）
   * - 设置颜色和发光效果
   * - 启用阴影投射
   *
   * 逆向前原代码逻辑命名: `_buildMesh()`
   */
  _buildMesh() {
    // 创建立方体几何（尺寸为 size * 2）
    const geometry = new THREE.BoxGeometry(
      this.size * 2,
      this.size * 2,
      this.size * 2
    );

    // 创建标准材质
    const material = new THREE.MeshStandardMaterial({
      color: this.color,
      emissive: this.emissive,
      roughness: 0.6,
      metalness: 0.2
    });

    // 创建网格
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.castShadow = true;

    // 添加到场景
    this.scene.add(this.mesh);
  }

  /**
   * 构建血条
   * - 使用 Canvas 绘制血条
   * - 转换为 CanvasTexture
   * - 使用 Sprite 材质（始终面向相机）
   * - 设置透明和深度测试
   *
   * 逆向前原代码逻辑命名: `_buildHpBar()`
   */
  _buildHpBar() {
    // 创建 Canvas 元素
    this.hpCanvas = document.createElement('canvas');
    this.hpCanvas.width = 128;
    this.hpCanvas.height = 24;

    // 创建 Canvas 纹理
    this.hpTexture = new THREE.CanvasTexture(this.hpCanvas);
    this.hpTexture.minFilter = THREE.LinearFilter;

    // 创建精灵材质
    const material = new THREE.SpriteMaterial({
      map: this.hpTexture,
      transparent: true,
      depthTest: false  // 禁用深度测试，始终显示在最前面
    });

    // 创建精灵
    this.hpSprite = new THREE.Sprite(material);
    this.hpSprite.scale.set(1.6, 0.3, 1);
    this.hpSprite.position.y = this.size + 1.2;

    // 添加到场景
    this.scene.add(this.hpSprite);

    // 绘制初始血条
    this._drawHpBar();
  }

  /**
   * 绘制血条
   * - 绘制圆角矩形背景（深灰色）
   * - 绘制边框（灰色）
   * - 绘制血量条（颜色随 HP 变化：绿色 > 黄色 > 红色）
   * - 绘制高光效果（半透明白色）
   *
   * 逆向前原代码逻辑命名: `_drawHpBar()`
   */
  _drawHpBar() {
    const ctx = this.hpCanvas.getContext('2d');
    const width = this.hpCanvas.width;
    const height = this.hpCanvas.height;

    // 计算血量比例（0.0 ~ 1.0）
    const hpRatio = Math.max(0, this.hp / this.maxHp);

    // 清空 Canvas
    ctx.clearRect(0, 0, width, height);

    // ========== 绘制背景 ==========
    ctx.fillStyle = '#111111';
    this._roundRect(ctx, 2, 2, width - 4, height - 4, 4);
    ctx.fill();

    // ========== 绘制边框 ==========
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 1;
    this._roundRect(ctx, 2, 2, width - 4, height - 4, 4);
    ctx.stroke();

    // ========== 绘制血量条 ==========
    if (hpRatio > 0) {
      // 计算血量条宽度
      const barWidth = Math.max(0, (width - 8) * hpRatio);

      // 根据血量比例选择颜色
      let barColor;
      if (hpRatio > 0.6) {
        barColor = '#33dd55';  // 绿色（健康）
      } else if (hpRatio > 0.3) {
        barColor = '#ddaa33';  // 黄色（警告）
      } else {
        barColor = '#dd3333';  // 红色（危险）
      }

      // 绘制血量条
      ctx.fillStyle = barColor;
      this._roundRect(ctx, 4, 4, barWidth, height - 8, 3);
      ctx.fill();

      // 绘制高光效果（上半部分半透明白色）
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      this._roundRect(ctx, 4, 4, barWidth, (height - 8) / 2, 3);
      ctx.fill();
    }

    // 标记纹理需要更新
    this.hpTexture.needsUpdate = true;
  }

  /**
   * 绘制圆角矩形（辅助函数）
   * @param {CanvasRenderingContext2D} ctx - Canvas 2D 上下文
   * @param {number} x - X 坐标
   * @param {number} y - Y 坐标
   * @param {number} width - 宽度
   * @param {number} height - 高度
   * @param {number} radius - 圆角半径
   *
   * 逆向前原代码逻辑命名: `_roundRect(e, t, s, i, n, o)`
   */
  _roundRect(ctx, x, y, width, height, radius) {
    // 限制圆角半径不超过宽度或高度的一半
    radius = Math.min(radius, width / 2, height / 2);

    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  /**
   * 更新敌人状态
   * @param {number} deltaTime - 时间增量（秒）
   * @param {PathManager} pathManager - 路径管理器
   *
   * 逆向前原代码逻辑命名: `update(e, t)`
   */
  update(deltaTime, pathManager) {
    // 如果已死亡或到达终点，不再更新
    if (this.isDead || this.reachedEnd) {
      return;
    }

    // ========== 更新减速效果 ==========
    if (this.slowTimer > 0) {
      this.slowTimer -= deltaTime;

      // 减速时间结束，恢复速度
      if (this.slowTimer <= 0) {
        this.slowFactor = 1;
      }
    }

    // ========== 计算移动距离 ==========
    const moveDistance = this.speed * this.slowFactor * deltaTime;
    this.distanceTraveled += moveDistance;

    // ========== 检查是否到达终点 ==========
    const totalLength = pathManager.totalLength;

    if (this.distanceTraveled >= totalLength) {
      this.reachedEnd = true;
      return;
    }

    // ========== 更新位置 ==========
    const position = pathManager.getPositionAtDistance(this.distanceTraveled);
    this.mesh.position.copy(position);

    // 飞行敌人添加飞行高度
    if (this.flying) {
      this.mesh.position.y += this.flyHeight;
    }

    // ========== 更新朝向 ==========
    const direction = pathManager.getDirectionAtDistance(this.distanceTraveled);

    if (direction.lengthSq() > 0) {
      // 朝向移动方向（保持 Y 轴不变）
      this.mesh.lookAt(
        this.mesh.position.x + direction.x,
        this.mesh.position.y,
        this.mesh.position.z + direction.z
      );
    }

    // ========== 更新血条位置 ==========
    this.hpSprite.position.x = this.mesh.position.x;
    this.hpSprite.position.z = this.mesh.position.z;
    this.hpSprite.position.y = (this.flying ? this.flyHeight : 0) + this.size + 1.2;
  }

  /**
   * 更新血条显示
   * 逆向前原代码逻辑命名: `_updateHpBar()`
   */
  _updateHpBar() {
    this._drawHpBar();
  }

  /**
   * 承受伤害
   * @param {number} damage - 伤害值
   *
   * 逆向前原代码逻辑命名: `takeDamage(e)`
   */
  takeDamage(damage) {
    // 扣除生命值
    this.hp -= damage;

    // 检查是否死亡
    if (this.hp <= 0) {
      this.hp = 0;
      this.isDead = true;
    }

    // 更新血条显示
    this._updateHpBar();
  }

  /**
   * 施加减速效果
   * @param {number} factor - 减速因子（0.5 = 50% 速度）
   * @param {number} duration - 持续时间（秒）
   *
   * 逆向前原代码逻辑命名: `applySlow(e, t)`
   */
  applySlow(factor, duration) {
    // 只应用更强的减速效果
    if (factor < this.slowFactor) {
      this.slowFactor = factor;
    }

    // 取最长的持续时间
    this.slowTimer = Math.max(this.slowTimer, duration);
  }

  /**
   * 销毁敌人并清理资源
   * - 移除网格和精灵
   * - 释放几何体、材质、纹理
   *
   * 逆向前原代码逻辑命名: `destroy()`
   */
  destroy() {
    // ========== 清理 3D 网格 ==========
    if (this.mesh) {
      this.scene.remove(this.mesh);

      // 遍历清理所有子对象的几何体和材质
      if (this.mesh.traverse) {
        this.mesh.traverse(obj => {
          if (obj.geometry) {
            obj.geometry.dispose();
          }
          if (obj.material) {
            obj.material.dispose();
          }
        });
      } else {
        // 直接清理几何体和材质
        if (this.mesh.geometry) {
          this.mesh.geometry.dispose();
        }
        if (this.mesh.material) {
          this.mesh.material.dispose();
        }
      }
    }

    // ========== 清理血条精灵 ==========
    if (this.hpSprite) {
      this.scene.remove(this.hpSprite);

      // 释放纹理
      if (this.hpTexture) {
        this.hpTexture.dispose();
      }

      // 释放材质
      if (this.hpSprite.material) {
        this.hpSprite.material.dispose();
      }
    }
  }
}
