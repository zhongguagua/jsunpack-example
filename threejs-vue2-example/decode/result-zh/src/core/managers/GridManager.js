/**
 * 网格数据管理器
 * 管理塔防地图的网格状态、路径标记、塔的放置和移除逻辑
 *
 * 功能包括：
 * - 网格初始化（2D 数组）
 * - 路径标记（标记敌人行走路径）
 * - 建造检测（检查是否可建造）
 * - 塔管理（放置、移除、查询）
 * - 坐标转换（网格坐标转世界坐标）
 * - 数据重置
 *
 * 网格状态码：
 * - 0: 空地（可建造）
 * - 1: 敌人路径（不可建造）
 * - 2: 已建造塔
 *
 * 逆向前原代码逻辑命名或类命名: `class m`
 */

import * as THREE from 'three';

export default class GridManager {
  /**
   * 创建网格管理器实例
   * @param {number} cols - 网格列数
   * @param {number} rows - 网格行数
   * @param {number} cellSize - 每个网格的尺寸（世界坐标单位）
   */
  constructor(cols, rows, cellSize) {
    /** @type {number} 网格列数 */
    this.cols = cols;

    /** @type {number} 网格行数 */
    this.rows = rows;

    /** @type {number} 每个网格的尺寸 */
    this.cellSize = cellSize;

    /** @type {number[][]} 2D 网格数组，存储每个格子的状态 */
    this.cells = [];

    /** @type {Object<string, Object>} 塔映射表，键为 "col,row" 格式的字符串 */
    this.towerMap = {};

    // 初始化网格数据
    this._initCells();
  }

  /**
   * 初始化网格数据
   * 创建一个 rows x cols 的 2D 数组，所有格子初始状态为 0（空地）
   * @private
   */
  _initCells() {
    this.cells = [];

    for (let row = 0; row < this.rows; row++) {
      this.cells[row] = [];

      for (let col = 0; col < this.cols; col++) {
        this.cells[row][col] = 0; // 0 表示空地
      }
    }
  }

  /**
   * 标记敌人路径
   * 将路径上的所有格子标记为 1（不可建造）
   * @param {Array<Object>} pathPoints - 路径点数组，每个点包含 {x, z} 网格坐标
   */
  markPath(pathPoints) {
    // 遍历路径的每一段
    for (let i = 0; i < pathPoints.length - 1; i++) {
      const start = pathPoints[i];
      const end = pathPoints[i + 1];

      // 标记这段路径
      this._markSegment(start, end);
    }
  }

  /**
   * 标记路径线段
   * 使用 Bresenham 直线算法变体标记两点之间的格子
   * @param {Object} start - 起点 {x, z}
   * @param {Object} end - 终点 {x, z}
   * @private
   */
  _markSegment(start, end) {
    // 计算方向（-1, 0, 或 1）
    const dx = Math.sign(end.x - start.x);
    const dz = Math.sign(end.z - start.z);

    let x = start.x;
    let z = start.z;

    // 从起点逐步移动到终点
    while (x !== end.x || z !== end.z) {
      // 标记当前格子（如果在有效范围内）
      if (x >= 0 && x < this.cols && z >= 0 && z < this.rows) {
        this.cells[z][x] = 1; // 1 表示敌人路径
      }

      // 沿着路径方向移动
      if (x !== end.x) {
        x += dx;
      } else if (z !== end.z) {
        z += dz;
      }
    }

    // 标记终点
    if (end.x >= 0 && end.x < this.cols && end.z >= 0 && end.z < this.rows) {
      this.cells[end.z][end.x] = 1;
    }
  }

  /**
   * 检查指定位置是否可以建造
   * @param {number} col - 列索引
   * @param {number} row - 行索引
   * @returns {boolean} 是否可以建造
   */
  canBuild(col, row) {
    // 检查边界
    if (col < 0) return false;
    if (col >= this.cols) return false;
    if (row < 0) return false;
    if (row >= this.rows) return false;

    // 检查格子状态（0 表示空地，可以建造）
    return this.cells[row][col] === 0;
  }

  /**
   * 在指定位置放置塔
   * @param {number} col - 列索引
   * @param {number} row - 行索引
   * @param {Object} tower - 塔对象
   */
  placeTower(col, row, tower) {
    this.cells[row][col] = 2; // 2 表示已建造塔
    this.towerMap[`${col},${row}`] = tower;
  }

  /**
   * 移除指定位置的塔
   * @param {number} col - 列索引
   * @param {number} row - 行索引
   */
  removeTower(col, row) {
    this.cells[row][col] = 0; // 恢复为空地
    delete this.towerMap[`${col},${row}`];
  }

  /**
   * 获取指定位置的塔对象
   * @param {number} col - 列索引
   * @param {number} row - 行索引
   * @returns {Object|null} 塔对象，如果不存在则返回 null
   */
  getTowerAt(col, row) {
    return this.towerMap[`${col},${row}`] || null;
  }

  /**
   * 将网格坐标转换为世界坐标
   * @param {number} col - 列索引
   * @param {number} row - 行索引
   * @returns {THREE.Vector3} 世界坐标位置
   */
  getWorldPosition(col, row) {
    // 计算格子中心点的世界坐标
    return new THREE.Vector3(
      col * this.cellSize + this.cellSize / 2,
      0,
      row * this.cellSize + this.cellSize / 2
    );
  }

  /**
   * 重置网格数据
   * 清空所有格子和塔映射表
   */
  reset() {
    this._initCells();
    this.towerMap = {};
  }
}
