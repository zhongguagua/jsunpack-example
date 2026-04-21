/**
 * 3D 场景管理器
 * 负责初始化和管理 Three.js 的 Scene、Camera、Renderer、Lights 和 Atmosphere
 * 处理渲染循环、窗口调整和资源清理
 *
 * 功能包括：
 * - 场景初始化（背景、雾效）
 * - 相机配置（透视投影、位置控制）
 * - 渲染器设置（阴影、色调映射、抗锯齿）
 * - 灯光系统（环境光、平行光、补光）
 * - 环境元素（地面、山丘、粒子系统）
 * - 渲染循环（空闲渲染、标准渲染）
 * - 窗口适配
 * - 资源管理（销毁清理）
 *
 * 逆向前原代码逻辑命名或类命名: `class p` (模块 7588)
 */

import * as THREE from 'three';
import { CAMERA, COLOR } from '../config/GameConstants.js';

export default class SceneManager {
  /**
   * 创建场景管理器实例
   * @param {HTMLElement} container - 包含渲染 canvas 的 DOM 元素
   */
  constructor(container) {
    /** @type {HTMLElement} 包含 Three.js canvas 的容器元素 */
    this.container = container;

    /** @type {THREE.Scene|null} Three.js 场景对象 */
    this.scene = null;

    /** @type {THREE.PerspectiveCamera|null} 透视相机对象 */
    this.camera = null;

    /** @type {THREE.WebGLRenderer|null} WebGL 渲染器对象 */
    this.renderer = null;

    /** @type {THREE.Clock} 时钟对象，用于计算帧时间增量 */
    this.clock = new THREE.Clock();

    /** @type {boolean} 是否激活空闲渲染（在游戏未开始时渲染循环） */
    this._idleRenderActive = true;

    // 初始化场景各组件
    this._initScene();
    this._initCamera();
    this._initRenderer();
    this._initLights();
    this._initAtmosphere();

    // 启动空闲渲染循环
    this._idleRender();
  }

  /**
   * 初始化 Three.js 场景
   * 设置背景色和雾效
   * @private
   */
  _initScene() {
    // 创建场景对象
    this.scene = new THREE.Scene();

    // 设置场景背景色为天空色
    this.scene.background = new THREE.Color(COLOR.SKY);

    // 添加雾效，颜色与天空相同，近距离 25，远距离 90
    this.scene.fog = new THREE.Fog(COLOR.FOG, 25, 90);
  }

  /**
   * 初始化透视相机
   * 根据 GameConstants 配置设置相机参数
   * @private
   */
  _initCamera() {
    // 计算容器的宽高比
    const aspect = this.container.clientWidth / this.container.clientHeight;

    // 创建透视相机，使用 GameConstants 中的 FOV、NEAR、FAR 参数
    this.camera = new THREE.PerspectiveCamera(
      CAMERA.FOV,
      aspect,
      CAMERA.NEAR,
      CAMERA.FAR
    );

    // 设置相机初始位置
    this.camera.position.set(
      CAMERA.INITIAL_POS.x,
      CAMERA.INITIAL_POS.y,
      CAMERA.INITIAL_POS.z
    );

    // 设置相机观察目标点
    this.camera.lookAt(
      CAMERA.LOOK_AT.x,
      CAMERA.LOOK_AT.y,
      CAMERA.LOOK_AT.z
    );
  }

  /**
   * 初始化 WebGL 渲染器
   * 配置抗锯齿、色调映射、阴影等渲染参数
   * @private
   */
  _initRenderer() {
    // 创建 WebGL 渲染器
    this.renderer = new THREE.WebGLRenderer({
      antialias: true, // 启用抗锯齿
      powerPreference: "high-performance" // 优先使用高性能 GPU
    });

    // 设置渲染器尺寸为容器尺寸
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);

    // 设置像素比，最大为 2（避免在高 DPI 设备上性能问题）
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // 设置色调映射为 ACES 电影色调映射
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;

    // 设置色调映射曝光度
    this.renderer.toneMappingExposure = 1.1;

    // 启用阴影映射
    this.renderer.shadowMap.enabled = true;

    // 设置阴影类型为 PCF 软阴影
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // 将渲染器的 canvas 元素添加到容器中
    this.container.appendChild(this.renderer.domElement);
  }

  /**
   * 初始化场景灯光
   * 添加环境光、主平行光和补光
   * @private
   */
  _initLights() {
    // 创建半球光（模拟天空和地面的环境光）
    // 天空颜色: 3359829 (浅蓝), 地面颜色: 0.4 (强度)
    const hemiLight = new THREE.HemisphereLight(3359829, 0.4);
    this.scene.add(hemiLight);

    // 创建主平行光（模拟太阳光）
    const mainDirLight = new THREE.DirectionalLight(16772829, 1.2);
    mainDirLight.position.set(25, 45, 15);
    mainDirLight.castShadow = true;

    // 配置阴影参数
    mainDirLight.shadow.mapSize.width = 2048;
    mainDirLight.shadow.mapSize.height = 2048;
    mainDirLight.shadow.camera.near = 1;
    mainDirLight.shadow.camera.far = 120;
    mainDirLight.shadow.camera.left = -45;
    mainDirLight.shadow.camera.right = 45;
    mainDirLight.shadow.camera.top = 45;
    mainDirLight.shadow.camera.bottom = -45;
    mainDirLight.shadow.bias = -0.001;
    mainDirLight.shadow.normalBias = 0.02;

    this.scene.add(mainDirLight);

    // 创建第二个半球光作为补光
    // 上方颜色: 6719658, 下方颜色: 2241297, 强度: 0.5
    const fillHemiLight = new THREE.HemisphereLight(6719658, 2241297, 0.5);
    fillHemiLight.position.set(0, 30, 0);
    this.scene.add(fillHemiLight);

    // 创建补光平行光（从左侧照射）
    const fillDirLight1 = new THREE.DirectionalLight(8952251, 0.3);
    fillDirLight1.position.set(-20, 20, -10);
    this.scene.add(fillDirLight1);

    // 创建补光平行光（从后方照射）
    const fillDirLight2 = new THREE.DirectionalLight(16772829, 0.25);
    fillDirLight2.position.set(0, 10, -30);
    this.scene.add(fillDirLight2);
  }

  /**
   * 初始化场景环境（地面）
   * 创建地面、山丘、大气粒子等环境元素
   * @private
   */
  _initAtmosphere() {
    // 创建 200x200 的地面平面
    const groundGeometry = new THREE.PlaneGeometry(200, 200);
    groundGeometry.rotateX(-Math.PI / 2);

    const groundMaterial = new THREE.MeshStandardMaterial({
      color: COLOR.ENV_GROUND,
      roughness: 1,
      metalness: 0
    });

    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.position.set(20, -0.3, 14);
    ground.receiveShadow = true;
    this.scene.add(ground);

    // 创建装饰性山丘
    this.createHills();

    // 创建大气粒子系统
    this._createAtmosphereParticles();
  }

  /**
   * 创建场景中的装饰性山丘
   * 使用圆柱体几何并通过 Y 轴缩放形成山丘形状
   * @private
   */
  createHills() {
    // 山丘配置数据
    const hills = [{
      x: -45,
      z: -20,
      r: 18, // 半径
      h: 6,  // 高度
      color: COLOR.HILL_COLOR
    }, {
      x: 85,
      z: -15,
      r: 20,
      h: 8,
      color: COLOR.HILL_COLOR
    }, {
      x: -40,
      z: 55,
      r: 22,
      h: 5,
      color: COLOR.HILL_COLOR_FAR
    }, {
      x: 80,
      z: 50,
      r: 16,
      h: 7,
      color: COLOR.HILL_COLOR_FAR
    }, {
      x: 20,
      z: -45,
      r: 25,
      h: 4,
      color: COLOR.HILL_COLOR
    }];

    // 为每个山丘创建网格
    hills.forEach(hill => {
      // 使用圆柱体几何，通过 Y 轴缩放创建山丘形状
      const geometry = new THREE.CylinderGeometry(hill.r, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2);
      const material = new THREE.MeshStandardMaterial({
        color: hill.color,
        roughness: 1,
        metalness: 0,
        flatShading: true // 使用平面着色，增强低多边形风格
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(hill.x, -0.3, hill.z);
      mesh.scale.y = hill.h / hill.r; // 通过缩放 Y 轴调整高度
      this.scene.add(mesh);
    });
  }

  /**
   * 创建大气粒子系统
   * 创建 60 个浮动粒子，使用正弦波动画营造氛围
   * @private
   */
  _createAtmosphereParticles() {
    const particleCount = 60;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    // 存储粒子的基础位置和相位
    this._particleBasePositions = [];

    for (let i = 0; i < particleCount; i++) {
      // 随机分布粒子位置
      const x = (Math.random() - 0.3) * 80;
      const y = Math.random() * 12 + 1;
      const z = (Math.random() - 0.2) * 60;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      // 记录基础位置和随机相位
      this._particleBasePositions.push({
        x: x,
        y: y,
        z: z,
        phase: Math.random() * Math.PI * 2 // 每个粒子的相位偏移
      });
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: COLOR.PARTICLE_COLOR,
      size: 0.2,
      transparent: true,
      opacity: 0.5,
      sizeAttenuation: true, // 粒子大小随距离衰减
      depthWrite: false // 禁用深度写入，实现透明效果
    });

    this._ambientParticles = new THREE.Points(geometry, material);
    this.scene.add(this._ambientParticles);

    // 创建反射地面（120x120 平面）
    const reflectGeometry = new THREE.PlaneGeometry(120, 120);
    reflectGeometry.rotateX(-Math.PI / 2);

    const reflectMaterial = new THREE.MeshStandardMaterial({
      color: 1122833, // 深蓝色
      transparent: true,
      opacity: 0.15,
      side: THREE.DoubleSide // 双面渲染
    });

    const reflectPlane = new THREE.Mesh(reflectGeometry, reflectMaterial);
    reflectPlane.position.set(20, -0.2, 14);
    this.scene.add(reflectPlane);
  }

  /**
   * 更新大气粒子动画
   * 使用正弦波函数创建粒子的浮动效果
   * @param {number} deltaTime - 时间增量（秒）
   */
  updateAtmosphere(deltaTime) {
    if (this._ambientParticles) {
      const positions = this._ambientParticles.geometry.attributes.position.array;
      const time = Date.now() * 0.001;

      for (let i = 0; i < this._particleBasePositions.length; i++) {
        const base = this._particleBasePositions[i];

        // 使用不同频率的正弦波创建自然的浮动效果
        positions[i * 3] = base.x + Math.sin(time + base.phase) * 0.5;
        positions[i * 3 + 1] = base.y + Math.sin(time * 0.7 + base.phase * 1.3) * 0.8;
        positions[i * 3 + 2] = base.z + Math.cos(time * 0.5 + base.phase) * 0.5;
      }

      // 标记位置属性需要更新
      this._ambientParticles.geometry.attributes.position.needsUpdate = true;
    }
  }

  /**
   * 标准渲染方法
   * 停止空闲渲染循环并执行一次渲染
   */
  render() {
    this._idleRenderActive = false;
    this.renderer.render(this.scene, this.camera);
  }

  /**
   * 空闲渲染循环
   * 在游戏未开始时持续渲染场景，用于展示场景动画
   * @private
   */
  _idleRender() {
    if (this._idleRenderActive) {
      requestAnimationFrame(() => this._idleRender());
      this.updateAtmosphere(0.016);
      this.renderer.render(this.scene, this.camera);
    }
  }

  /**
   * 处理窗口大小变化
   * 更新相机宽高比和渲染器尺寸
   */
  handleResize() {
    if (!this.container) {
      return;
    }

    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  /**
   * 销毁场景管理器
   * 清理所有资源，释放内存
   */
  destroy() {
    this._idleRenderActive = false;

    // 从 DOM 中移除渲染器的 canvas 元素
    if (this.renderer && this.renderer.domElement) {
      this.container.removeChild(this.renderer.domElement);
    }

    // 释放渲染器资源
    if (this.renderer) {
      this.renderer.dispose();
    }
  }
}
