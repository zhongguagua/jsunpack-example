/**
 * 地图管理器模块
 * 负责构建和管理塔防游戏地图的3D视觉元素，包括地形生成、路径可视化、网格系统、
 * 高亮显示、范围指示器、起点和终点标记等。该类整合了网格数据管理和3D渲染，提供地图的完整视觉表现。
 *
 * 逆向前原代码逻辑命名或类命名: `class g`
 */

import GridManager from './GridManager.js';
import PathManager from './PathManager.js';
import { GRID, COLOR, MAP_PATH, TOWER_STATS } from '../../config/GameConstants.js';

/**
 * 地图管理器类
 * 管理游戏地图的所有3D视觉元素，包括地形、路径、网格、标记等
 */
export default class MapManager {
  /**
   * 构造函数
   * @param {THREE.Scene} scene - Three.js 场景对象
   */
  constructor(scene) {
    /** @type {THREE.Scene} 场景引用 */
    this.scene = scene;

    /** @type {GridManager} 网格管理器 */
    this.grid = new GridManager(GRID.COLS, GRID.ROWS, GRID.CELL_SIZE);

    /** @type {PathManager} 路径管理器 */
    this.path = new PathManager();

    /** @type {THREE.Group} 地图对象组容器 */
    this.mapGroup = new THREE.Group();

    /** @type {THREE.Mesh} 高亮网格（鼠标悬停提示） */
    this.highlightMesh = null;

    /** @type {THREE.Mesh} 范围圆环（显示塔的攻击范围） */
    this.rangeCircle = null;

    /** @type {number} 动画时间累积器 */
    this.time = 0;

    // 构建所有地图元素
    this._buildTerrain();
    this._buildPath();
    this._buildGridOverlay();
    this._buildMarkers();
    this._buildHighlight();
    this._buildRangeCircle();

    // 将地图组添加到场景
    this.scene.add(this.mapGroup);
  }

  /**
   * 创建棋盘格纹理
   * 使用 Canvas 2D API 绘制棋盘格图案，用于地形表面
   * @param {number} size - 纹理尺寸（像素）
   * @param {number} cols - 列数
   * @param {number} rows - 行数
   * @param {string} color1 - 第一种颜色（十六进制字符串）
   * @param {string} color2 - 第二种颜色（十六进制字符串）
   * @returns {THREE.CanvasTexture} 棋盘格纹理
   */
  _createCheckerboardTexture(size, cols, rows, color1, color2) {
    // 创建 canvas 元素
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    // 计算每个格子的尺寸
    const tileWidth = size / cols;
    const tileHeight = size / rows;

    // 绘制棋盘格图案
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        // 棋盘格模式：(行 + 列) 为偶数时使用第一种颜色
        const isColor1 = (row + col) % 2 === 0;
        ctx.fillStyle = isColor1 ? color1 : color2;
        ctx.fillRect(col * tileWidth, row * tileHeight, tileWidth, tileHeight);
      }
    }

    // 创建 Three.js 纹理
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.WrapMode;
    texture.wrapT = THREE.WrapMode;

    return texture;
  }

  /**
   * 构建地形
   * 创建棋盘格纹理地面、四周边框和角落装饰
   */
  _buildTerrain() {
    // 计算地形尺寸
    const mapWidth = GRID.COLS * GRID.CELL_SIZE;
    const mapHeight = GRID.ROWS * GRID.CELL_SIZE;

    // 创建棋盘格纹理（20列14行，深绿和浅绿交替）
    const terrainTexture = this._createCheckerboardTexture(512, 20, 14, '#2a4a28', '#244222');
    terrainTexture.repeat.set(1, 1);

    // 创建地面几何体
    const terrainGeometry = new THREE.PlaneGeometry(mapWidth, mapHeight, 20, 14);
    terrainGeometry.rotateX(-Math.PI / 2); // 旋转至水平

    // 为地面添加随机高度扰动，创造自然不平整效果
    const positionAttribute = terrainGeometry.attributes.position;
    for (let i = 0; i < positionAttribute.count; i++) {
      const y = positionAttribute.getY(i);
      // 只在接近地面的顶点添加扰动
      if (Math.abs(y) < 0.01) {
        positionAttribute.setY(i, (Math.random() - 0.5) * 0.04);
      }
    }
    terrainGeometry.computeVertexNormals();

    // 创建地面材质
    const terrainMaterial = new THREE.MeshStandardMaterial({
      map: terrainTexture,
      roughness: 0.9,    // 粗糙度
      metalness: 0       // 金属度
    });

    // 创建地面网格
    const terrainMesh = new THREE.Mesh(terrainGeometry, terrainMaterial);
    terrainMesh.position.set(mapWidth / 2, 0, mapHeight / 2);
    terrainMesh.receiveShadow = true; // 接收阴影
    this.mapGroup.add(terrainMesh);

    // 创建边框材质
    const borderMaterial = new THREE.MeshStandardMaterial({
      color: 3811866,         // 深灰色（十进制RGB）
      roughness: 0.85,
      metalness: 0.1
    });

    // 创建底部边框
    const bottomBorder = new THREE.Mesh(
      new THREE.BoxGeometry(mapWidth + 3, 0.4, 1.5),
      borderMaterial
    );
    bottomBorder.position.set(mapWidth / 2, 0.2, mapHeight + 0.75);
    bottomBorder.receiveShadow = true;
    this.mapGroup.add(bottomBorder);

    // 创建顶部边框
    const topBorder = new THREE.Mesh(
      new THREE.BoxGeometry(mapWidth + 3, 0.4, 1.5),
      borderMaterial
    );
    topBorder.position.set(mapWidth / 2, 0.2, -0.75);
    topBorder.receiveShadow = true;
    this.mapGroup.add(topBorder);

    // 创建右侧边框
    const rightBorder = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.4, mapHeight + 3),
      borderMaterial
    );
    rightBorder.position.set(mapWidth + 0.75, 0.2, mapHeight / 2);
    rightBorder.receiveShadow = true;
    this.mapGroup.add(rightBorder);

    // 创建左侧边框
    const leftBorder = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.4, mapHeight + 3),
      borderMaterial
    );
    leftBorder.position.set(-0.75, 0.2, mapHeight / 2);
    leftBorder.receiveShadow = true;
    this.mapGroup.add(leftBorder);

    // 创建角落装饰（圆柱体）
    const cornerGeometry = new THREE.CylinderGeometry(0.3, 0.35, 0.8, 8);
    const cornerMaterial = new THREE.MeshStandardMaterial({
      color: 4864554,         // 褐色
      roughness: 0.7,
      metalness: 0.15
    });

    // 四个角落的位置
    const cornerPositions = [
      [-0.75, mapHeight + 0.75],  // 左下
      [mapWidth + 0.75, mapHeight + 0.75],  // 右下
      [-0.75, -0.75],             // 左上
      [mapWidth + 0.75, -0.75]    // 右上
    ];

    cornerPositions.forEach(([x, z]) => {
      const corner = new THREE.Mesh(cornerGeometry, cornerMaterial);
      corner.position.set(x, 0.4, z);
      corner.castShadow = true;
      this.mapGroup.add(corner);
    });
  }

  /**
   * 构建敌人路径
   * 标记网格路径并创建路径可视化效果
   */
  _buildPath() {
    const pathPoints = MAP_PATH;

    // 在网格管理器中标记路径
    this.grid.markPath(pathPoints);

    // 为每段路径创建可视化
    for (let i = 0; i < pathPoints.length - 1; i++) {
      const start = pathPoints[i];
      const end = pathPoints[i + 1];
      this._buildPathSegment(start, end);
    }
  }

  /**
   * 构建单段路径
   * 创建三层路径效果：底层深色路径、中层浅色中心线、顶层边缘线
   * @param {Object} start - 起点网格坐标 {x, z}
   * @param {Object} end - 终点网格坐标 {x, z}
   */
  _buildPathSegment(start, end) {
    // 计算路径段的网格距离
    const deltaX = end.x - start.x;
    const deltaZ = end.z - start.z;
    const length = (Math.abs(deltaX) + Math.abs(deltaZ)) * GRID.CELL_SIZE;

    // 判断是水平路径还是垂直路径
    const isHorizontal = Math.abs(deltaX) > 0;

    // 计算路径中心点世界坐标
    const centerX = (start.x + end.x) / 2 * GRID.CELL_SIZE + GRID.CELL_SIZE / 2;
    const centerZ = (start.z + end.z) / 2 * GRID.CELL_SIZE + GRID.CELL_SIZE / 2;

    // 计算路径宽度
    const pathWidth = isHorizontal ? length : GRID.CELL_SIZE * 0.95;
    const pathDepth = isHorizontal ? GRID.CELL_SIZE * 0.95 : length;

    // ===== 底层：深色路径 =====
    const baseGeometry = new THREE.BoxGeometry(pathWidth, 0.08, pathDepth);
    const baseMaterial = new THREE.MeshStandardMaterial({
      color: COLOR.PATH,
      roughness: 0.95,
      metalness: 0
    });
    const basePath = new THREE.Mesh(baseGeometry, baseMaterial);
    basePath.position.set(centerX, 0.04, centerZ);
    basePath.receiveShadow = true;
    this.mapGroup.add(basePath);

    // ===== 中层：浅色中心线 =====
    const centerWidth = isHorizontal ? length : GRID.CELL_SIZE * 0.5;
    const centerDepth = isHorizontal ? GRID.CELL_SIZE * 0.5 : length;

    const centerGeometry = new THREE.BoxGeometry(centerWidth, 0.09, centerDepth);
    const centerMaterial = new THREE.MeshStandardMaterial({
      color: COLOR.PATH_CENTER,
      roughness: 0.9,
      metalness: 0
    });
    const centerPath = new THREE.Mesh(centerGeometry, centerMaterial);
    centerPath.position.set(centerX, 0.045, centerZ);
    centerPath.receiveShadow = true;
    this.mapGroup.add(centerPath);

    // ===== 顶层：两侧边缘线 =====
    const edgeThickness = 0.12;
    const edgeColor = COLOR.PATH_EDGE;

    if (isHorizontal) {
      // 水平路径的边缘（前后两条）
      const edgeGeometry = new THREE.BoxGeometry(length, 0.12, edgeThickness);
      const edgeMaterial = new THREE.MeshStandardMaterial({
        color: edgeColor,
        roughness: 0.8,
        metalness: 0.05
      });

      // 前边缘
      const frontEdge = new THREE.Mesh(edgeGeometry, edgeMaterial);
      frontEdge.position.set(centerX, 0.06, centerZ + GRID.CELL_SIZE * 0.48);
      frontEdge.receiveShadow = true;
      this.mapGroup.add(frontEdge);

      // 后边缘（克隆前边缘）
      const backEdge = frontEdge.clone();
      backEdge.position.z = centerZ - GRID.CELL_SIZE * 0.48;
      this.mapGroup.add(backEdge);
    } else {
      // 垂直路径的边缘（左右两条）
      const edgeGeometry = new THREE.BoxGeometry(edgeThickness, 0.12, length);
      const edgeMaterial = new THREE.MeshStandardMaterial({
        color: edgeColor,
        roughness: 0.8,
        metalness: 0.05
      });

      // 左边缘
      const leftEdge = new THREE.Mesh(edgeGeometry, edgeMaterial);
      leftEdge.position.set(centerX + GRID.CELL_SIZE * 0.48, 0.06, centerZ);
      leftEdge.receiveShadow = true;
      this.mapGroup.add(leftEdge);

      // 右边缘（克隆左边缘）
      const rightEdge = leftEdge.clone();
      rightEdge.position.x = centerX - GRID.CELL_SIZE * 0.48;
      this.mapGroup.add(rightEdge);
    }
  }

  /**
   * 构建网格覆盖层
   * 绘制半透明网格线，辅助玩家定位
   */
  _buildGridOverlay() {
    // 创建线条材质
    const lineMaterial = new THREE.LineBasicMaterial({
      color: COLOR.GRID_LINE,
      transparent: true,
      opacity: 0.2
    });

    const mapWidth = GRID.COLS * GRID.CELL_SIZE;
    const mapHeight = GRID.ROWS * GRID.CELL_SIZE;

    // 绘制垂直线（列分隔线）
    for (let i = 0; i <= GRID.COLS; i++) {
      const points = [
        new THREE.Vector3(i * GRID.CELL_SIZE, 0.02, 0),
        new THREE.Vector3(i * GRID.CELL_SIZE, 0.02, mapHeight)
      ];
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      this.mapGroup.add(new THREE.Line(geometry, lineMaterial));
    }

    // 绘制水平线（行分隔线）
    for (let i = 0; i <= GRID.ROWS; i++) {
      const points = [
        new THREE.Vector3(0, 0.02, i * GRID.CELL_SIZE),
        new THREE.Vector3(mapWidth, 0.02, i * GRID.CELL_SIZE)
      ];
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      this.mapGroup.add(new THREE.Line(geometry, lineMaterial));
    }
  }

  /**
   * 构建起点和终点标记
   * 起点：旋转圆环 + 浮动球体 + 垂直柱
   * 终点：基座平台 + 4个角柱 + 旋转圆环 + 旗帜
   */
  _buildMarkers() {
    // ===== 起点标记 =====
    // 计算起点位置
    const spawnWorldPos = this.grid.getWorldPosition(
      Math.max(0, MAP_PATH[0].x),
      MAP_PATH[0].z
    );
    const spawnX = MAP_PATH[0].x < 0 ? -GRID.CELL_SIZE / 2 : spawnWorldPos.x;
    const spawnZ = spawnWorldPos.z;

    // 创建旋转圆环（TorusGeometry）
    const spawnRingGeometry = new THREE.TorusGeometry(0.8, 0.12, 8, 24);
    spawnRingGeometry.rotateX(Math.PI / 2); // 旋转至水平
    const spawnRingMaterial = new THREE.MeshStandardMaterial({
      color: COLOR.SPAWN,
      emissive: COLOR.SPAWN_EMISSIVE,
      emissiveIntensity: 1.5,
      roughness: 0.4,
      metalness: 0.6
    });
    const spawnRing = new THREE.Mesh(spawnRingGeometry, spawnRingMaterial);
    spawnRing.position.set(spawnX, 0.2, spawnZ);
    spawnRing.castShadow = true;
    this.mapGroup.add(spawnRing);
    this.spawnRing = spawnRing; // 保存引用用于动画

    // 创建浮动球体（圆柱体）
    const spawnOrbGeometry = new THREE.CylinderGeometry(0.3, 12, 8);
    const spawnOrbMaterial = new THREE.MeshStandardMaterial({
      color: 16729156,         // 金色
      transparent: true,
      opacity: 0.6
    });
    const spawnOrb = new THREE.Mesh(spawnOrbGeometry, spawnOrbMaterial);
    spawnOrb.position.set(spawnX, 0.5, spawnZ);
    this.mapGroup.add(spawnOrb);
    this.spawnOrb = spawnOrb; // 保存引用用于动画

    // 创建垂直柱体
    const spawnPoleGeometry = new THREE.CylinderGeometry(0.08, 0.08, 1.8, 6);
    const spawnPoleMaterial = new THREE.MeshStandardMaterial({
      color: 5583667,          // 深褐色
      roughness: 0.6,
      metalness: 0.3
    });
    const spawnPole = new THREE.Mesh(spawnPoleGeometry, spawnPoleMaterial);
    spawnPole.position.set(spawnX, 0.9, spawnZ);
    spawnPole.castShadow = true;
    this.mapGroup.add(spawnPole);

    // ===== 终点标记 =====
    // 计算终点位置
    const endPathPoint = MAP_PATH[MAP_PATH.length - 1];
    const endWorldPos = this.grid.getWorldPosition(
      Math.min(GRID.COLS - 1, endPathPoint.x),
      endPathPoint.z
    );
    const endX = endPathPoint.x >= GRID.COLS ?
      GRID.COLS * GRID.CELL_SIZE + GRID.CELL_SIZE / 2 :
      endWorldPos.x;
    const endZ = endWorldPos.z;

    // 创建基座平台
    const baseGeometry = new THREE.BoxGeometry(
      GRID.CELL_SIZE * 1.1,
      1.8,
      GRID.CELL_SIZE * 1.1
    );
    const baseMaterial = new THREE.MeshStandardMaterial({
      color: COLOR.BASE,
      emissive: COLOR.BASE_EMISSIVE,
      emissiveIntensity: 0.8,
      roughness: 0.5,
      metalness: 0.4
    });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.set(endX, 0.9, endZ);
    base.castShadow = true;
    this.mapGroup.add(base);

    // 创建4个角柱
    for (let i = 0; i < 4; i++) {
      const pillarGeometry = new THREE.BoxGeometry(0.3, 0.4, 0.3);
      const pillar = new THREE.Mesh(pillarGeometry, baseMaterial);
      const angle = i / 4 * Math.PI * 2;
      const radius = GRID.CELL_SIZE * 0.55;
      pillar.position.set(
        endX + Math.cos(angle) * radius,
        2,
        endZ + Math.sin(angle) * radius
      );
      pillar.castShadow = true;
      this.mapGroup.add(pillar);
    }

    // 创建旋转圆环（TorusGeometry）
    const baseRingGeometry = new THREE.TorusGeometry(1.2, 0.08, 8, 24);
    baseRingGeometry.rotateX(Math.PI / 2);
    const baseRingMaterial = new THREE.MeshStandardMaterial({
      color: 4491519,          // 蓝灰色
      transparent: true,
      opacity: 0.4
    });
    const baseRing = new THREE.Mesh(baseRingGeometry, baseRingMaterial);
    baseRing.position.set(endX, 0.1, endZ);
    this.mapGroup.add(baseRing);
    this.baseRing = baseRing; // 保存引用用于动画

    // 创建旗帜杆
    const flagPoleGeometry = new THREE.CylinderGeometry(0.04, 0.04, 2.5, 6);
    const flagPoleMaterial = new THREE.MeshStandardMaterial({
      color: 11184844,         // 银色
      roughness: 0.4,
      metalness: 0.7
    });
    const flagPole = new THREE.Mesh(flagPoleGeometry, flagPoleMaterial);
    flagPole.position.set(endX, 1.25, endZ);
    flagPole.castShadow = true;
    this.mapGroup.add(flagPole);

    // 创建旗帜（PlaneGeometry）
    const flagGeometry = new THREE.PlaneGeometry(0.8, 0.5);
    const flagMaterial = new THREE.MeshStandardMaterial({
      color: 4491519,          // 蓝灰色
      emissive: 1122884,       // 深蓝色
      emissiveIntensity: 0.5,
      roughness: 0.7,
      metalness: 0.2,
      side: THREE.DoubleSide
    });
    const flag = new THREE.Mesh(flagGeometry, flagMaterial);
    flag.position.set(endX + 0.4, 2.3, endZ);
    this.mapGroup.add(flag);
    this.flag = flag; // 保存引用用于动画
  }

  /**
   * 构建高亮网格
   * 创建半透明平面用于鼠标悬停提示
   */
  _buildHighlight() {
    const highlightGeometry = new THREE.PlaneGeometry(GRID.CELL_SIZE, GRID.CELL_SIZE);
    highlightGeometry.rotateX(-Math.PI / 2); // 旋转至水平

    const highlightMaterial = new THREE.MeshStandardMaterial({
      color: COLOR.GRID_HIGHLIGHT,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    this.highlightMesh = new THREE.Mesh(highlightGeometry, highlightMaterial);
    this.highlightMesh.visible = false; // 初始隐藏
    this.highlightMesh.position.y = 0.05;
    this.mapGroup.add(this.highlightMesh);
  }

  /**
   * 构建范围圆环
   * 创建用于显示塔攻击范围的圆环
   */
  _buildRangeCircle() {
    const rangeGeometry = new THREE.RingGeometry(4.9, 5, 48);
    rangeGeometry.rotateX(-Math.PI / 2); // 旋转至水平

    const rangeMaterial = new THREE.MeshStandardMaterial({
      color: COLOR.RANGE_CIRCLE,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    this.rangeCircle = new THREE.Mesh(rangeGeometry, rangeMaterial);
    this.rangeCircle.visible = false; // 初始隐藏
    this.rangeCircle.position.y = 0.08;
    this.mapGroup.add(this.rangeCircle);
  }

  /**
   * 高亮指定网格
   * @param {number} col - 列索引
   * @param {number} row - 行索引
   */
  highlightCell(col, row) {
    // 边界检查
    if (col < 0 || col >= GRID.COLS || row < 0 || row >= GRID.ROWS) {
      this.highlightMesh.visible = false;
      return;
    }

    // 获取世界坐标
    const worldPos = this.grid.getWorldPosition(col, row);
    this.highlightMesh.position.x = worldPos.x;
    this.highlightMesh.position.z = worldPos.z;
    this.highlightMesh.visible = true;

    // 根据可建造状态改变颜色
    const canBuild = this.grid.canBuild(col, row);
    this.highlightMesh.material.color.setHex(
      canBuild ? COLOR.GRID_HIGHLIGHT : COLOR.RANGE_CIRCLE_INVALID
    );
  }

  /**
   * 显示建造预览范围
   * @param {string} towerType - 塔类型（arrow, cannon, ice, lightning, sniper）
   */
  showPlacementRange(towerType) {
    const towerStats = TOWER_STATS[towerType];
    if (!towerStats) {
      return;
    }

    // 获取一级塔的攻击范围
    const range = towerStats.range[0];
    this._updateRangeCircle(range, null);
  }

  /**
   * 显示已建塔的攻击范围
   * @param {Object} tower - 塔对象
   */
  showTowerRange(tower) {
    if (!tower) {
      return;
    }

    // 获取对应等级的攻击范围
    const towerStats = TOWER_STATS[tower.type];
    const range = towerStats.range[tower.level];
    this._updateRangeCircle(range, tower);
  }

  /**
   * 更新范围圆环
   * @param {number} radius - 范围半径
   * @param {Object} tower - 塔对象（可选，用于定位）
   */
  _updateRangeCircle(radius, tower) {
    // 创建新的圆环几何体（内径略小于外径，避免深度冲突）
    const innerRadius = Math.max(0.01, radius - 0.15);
    this.rangeCircle.geometry.dispose();
    this.rangeCircle.geometry = new THREE.RingGeometry(innerRadius, radius, 48);
    this.rangeCircle.geometry.rotateX(-Math.PI / 2);

    // 如果提供了塔对象，设置位置
    if (tower) {
      this.rangeCircle.position.x = tower.mesh.position.x;
      this.rangeCircle.position.z = tower.mesh.position.z;
    }

    this.rangeCircle.visible = true;
  }

  /**
   * 隐藏范围圆环和高亮网格
   */
  hideRangeCircle() {
    if (this.rangeCircle) {
      this.rangeCircle.visible = false;
    }
    if (this.highlightMesh) {
      this.highlightMesh.visible = false;
    }
  }

  /**
   * 检查指定位置是否可以建造
   * @param {number} col - 列索引
   * @param {number} row - 行索引
   * @returns {boolean} 是否可以建造
   */
  canBuild(col, row) {
    return this.grid.canBuild(col, row);
  }

  /**
   * 在指定位置放置塔
   * @param {number} col - 列索引
   * @param {number} row - 行索引
   * @param {Object} tower - 塔对象
   */
  placeTower(col, row, tower) {
    this.grid.placeTower(col, row, tower);
  }

  /**
   * 移除指定位置的塔
   * @param {number} col - 列索引
   * @param {number} row - 行索引
   */
  removeTower(col, row) {
    this.grid.removeTower(col, row);
  }

  /**
   * 获取指定位置的塔对象
   * @param {number} col - 列索引
   * @param {number} row - 行索引
   * @returns {Object|null} 塔对象或null
   */
  getTowerAt(col, row) {
    return this.grid.getTowerAt(col, row);
  }

  /**
   * 更新动画效果
   * @param {number} deltaTime - 时间增量（秒）
   */
  update(deltaTime) {
    // 累积时间
    this.time += deltaTime;

    // 旋转起点圆环
    if (this.spawnRing) {
      this.spawnRing.rotation.z += deltaTime * 1.5;
    }

    // 浮动起点球体 + 透明度闪烁
    if (this.spawnOrb) {
      this.spawnOrb.position.y = 0.5 + Math.sin(this.time * 3) * 0.15;
      this.spawnOrb.material.opacity = 0.4 + Math.sin(this.time * 4) * 0.2;
    }

    // 闪烁终点圆环
    if (this.baseRing) {
      this.baseRing.material.opacity = 0.25 + Math.sin(this.time * 2) * 0.15;
    }

    // 摇晃旗帜
    if (this.flag) {
      this.flag.rotation.y = Math.sin(this.time * 2) * 0.1;
    }
  }

  /**
   * 重置地图数据
   * 清除所有塔并重新标记路径
   */
  reset() {
    this.grid.reset();
    this.grid.markPath(MAP_PATH);
  }
}
