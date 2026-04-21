/**
 * 路径管理器
 * 处理敌人移动路径的插值计算，支持按进度或距离获取位置和方向
 *
 * 功能包括：
 * - 从配置构建路径数据
 * - 按进度（0-1）获取位置
 * - 按距离获取位置
 * - 获取指定距离处的移动方向
 * - 路径长度计算
 *
 * 数据结构：
 * - waypoints: 网格坐标路径点 [{x, z}, ...]
 * - worldPoints: 世界坐标路径点 [Vector3, ...]
 * - segmentLengths: 每段长度 [number, ...]
 * - cumulativeLengths: 累积长度 [0, L1, L1+L2, ...]
 * - totalLength: 总路径长度
 *
 * 逆向前原代码逻辑命名或类命名: `class w`
 */

import * as THREE from 'three';
import { MAP_PATH, GRID } from '../../config/GameConstants.js';

export default class PathManager {
  /**
   * 创建路径管理器实例
   * 自动从 GameConstants 加载路径配置
   */
  constructor() {
    /** @type {Array<{x: number, z: number}>} 网格坐标路径点 */
    this.waypoints = [];

    /** @type {Array<THREE.Vector3>} 世界坐标路径点 */
    this.worldPoints = [];

    /** @type {number} 路径总长度 */
    this.totalLength = 0;

    /** @type {number[]} 每段路径的长度 */
    this.segmentLengths = [];

    /** @type {number[]} 累积长度数组，用于快速定位 */
    this.cumulativeLengths = [];

    // 从配置构建路径数据
    this._buildFromConfig();
  }

  /**
   * 从配置构建路径数据
   * 将网格坐标转换为世界坐标，计算每段长度和总长度
   * @private
   */
  _buildFromConfig() {
    // 从配置中获取路径点（网格坐标）
    this.waypoints = MAP_PATH.map(point => ({
      x: point.x,
      z: point.z
    }));

    // 将网格坐标转换为世界坐标
    this.worldPoints = this.waypoints.map(point => {
      return new THREE.Vector3(
        point.x * GRID.CELL_SIZE + GRID.CELL_SIZE / 2,
        0.5, // 略高于地面（0.3）
        point.z * GRID.CELL_SIZE + GRID.CELL_SIZE / 2
      );
    });

    // 初始化长度数组
    this.segmentLengths = [];
    this.cumulativeLengths = [0];
    this.totalLength = 0;

    // 计算每段长度和累积长度
    for (let i = 0; i < this.worldPoints.length - 1; i++) {
      const segmentLength = this.worldPoints[i].distanceTo(this.worldPoints[i + 1]);

      this.segmentLengths.push(segmentLength);
      this.totalLength += segmentLength;
      this.cumulativeLengths.push(this.totalLength);
    }
  }

  /**
   * 按进度获取位置
   * @param {number} progress - 进度值（0.0 - 1.0）
   * @returns {THREE.Vector3} 对应进度的世界坐标位置
   */
  getPositionAtProgress(progress) {
    // 将进度转换为距离
    const distance = progress * this.totalLength;

    return this.getPositionAtDistance(distance);
  }

  /**
   * 按距离获取位置
   * 使用线性插值计算路径上指定距离处的位置
   * @param {number} distance - 距离起点的距离
   * @returns {THREE.Vector3} 对应距离的世界坐标位置
   */
  getPositionAtDistance(distance) {
    // 边界检查：距离小于等于0，返回起点
    if (distance <= 0) {
      return this.worldPoints[0].clone();
    }

    // 边界检查：距离大于等于总长度，返回终点
    if (distance >= this.totalLength) {
      return this.worldPoints[this.worldPoints.length - 1].clone();
    }

    // 查找距离所在的路径段
    for (let i = 0; i < this.segmentLengths.length; i++) {
      // 检查距离是否在当前段内
      if (distance <= this.cumulativeLengths[i + 1]) {
        // 计算在当前段内的插值参数（0.0 - 1.0）
        const segmentStartDistance = this.cumulativeLengths[i];
        const t = (distance - segmentStartDistance) / this.segmentLengths[i];

        // 线性插值计算位置
        return new THREE.Vector3().lerpVectors(
          this.worldPoints[i],
          this.worldPoints[i + 1],
          t
        );
      }
    }

    // 默认返回终点（理论上不会执行到这里）
    return this.worldPoints[this.worldPoints.length - 1].clone();
  }

  /**
   * 获取指定距离处的移动方向
   * 通过计算当前距离和稍远距离的位置差来获得方向向量
   * @param {number} distance - 距离起点的距离
   * @returns {THREE.Vector3} 归一化的方向向量
   */
  getDirectionAtDistance(distance) {
    // 获取当前位置
    const currentPos = this.getPositionAtDistance(distance);

    // 获取稍微前方一点的位置（偏移 0.1 单位）
    const nextPos = this.getPositionAtDistance(distance + 0.1);

    // 计算方向向量并归一化
    return nextPos.sub(currentPos).normalize();
  }
}
