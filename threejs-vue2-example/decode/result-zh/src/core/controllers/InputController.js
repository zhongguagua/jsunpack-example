/**
 * 用户输入控制器
 * 处理鼠标交互事件（移动、点击、右键菜单）
 * 提供射线投射和坐标转换功能
 *
 * 功能包括：
 * - 鼠标移动检测（悬停高亮）
 * - 左键点击处理（网格选择/建造）
 * - 右键点击处理（取消/上下文菜单）
 * - 射线投射（屏幕坐标转世界坐标）
 * - 坐标转换（世界坐标转网格坐标）
 * - 窗口调整代理
 *
 * 回调接口：
 * - onCellClick(col, row) - 点击网格回调
 * - onCellHover(col, row) - 悬停网格回调
 * - onRightClick() - 右键点击回调
 * - onBackgroundClick() - 点击背景回调
 *
 * 逆向前原代码逻辑命名或类命名: `class u`
 */

import * as THREE from 'three';
import { GRID } from '../../config/GameConstants.js';

export default class InputController {
  /**
   * 创建输入控制器实例
   * @param {SceneManager} renderer - 场景管理器实例
   * @param {HTMLElement} container - 容器 DOM 元素
   */
  constructor(renderer, container) {
    /** @type {SceneManager} 场景管理器实例 */
    this.renderer = renderer;

    /** @type {HTMLElement} 容器元素 */
    this.container = container;

    /** @type {THREE.PerspectiveCamera} 相机实例（从渲染器获取） */
    this.camera = renderer.camera;

    /** @type {THREE.Scene} 场景实例（从渲染器获取） */
    this.scene = renderer.scene;

    /** @type {THREE.Raycaster} 射线投射器，用于鼠标拾取 */
    this.raycaster = new THREE.Raycaster();

    /** @type {THREE.Vector2} 归一化设备坐标 (NDC) */
    this.mouse = new THREE.Vector2();

    /** @type {THREE.Plane} 地面平面，用于射线投射 */
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    /** @type {Function|null} 点击网格回调函数 */
    this.onCellClick = null;

    /** @type {Function|null} 悬停网格回调函数 */
    this.onCellHover = null;

    /** @type {Function|null} 右键点击回调函数 */
    this.onRightClick = null;

    /** @type {Function|null} 点击背景回调函数 */
    this.onBackgroundClick = null;

    // 绑定事件处理器到实例
    this._onMouseMove = this._handleMouseMove.bind(this);
    this._onLeftClick = this._handleLeftClick.bind(this);
    this._onRightClick = this._handleRightClick.bind(this);
    this._onContextMenu = event => event.preventDefault(); // 阻止默认右键菜单
    this._onResize = this._handleResize.bind(this);

    // 注册事件监听器
    this.container.addEventListener('mousemove', this._onMouseMove);
    this.container.addEventListener('click', this._onLeftClick);
    this.container.addEventListener('contextmenu', this._onContextMenu);
    this.container.addEventListener('contextmenu', this._onRightClick);
    window.addEventListener('resize', this._onResize);
  }

  /**
   * 获取鼠标射线与地面的交点
   * 将屏幕坐标转换为世界坐标
   * @param {MouseEvent} event - 鼠标事件对象
   * @returns {THREE.Vector3|null} 世界坐标交点，如果未相交则返回 null
   * @private
   */
  _getIntersection(event) {
    // 获取容器的边界矩形
    const rect = this.container.getBoundingClientRect();

    // 将屏幕坐标转换为归一化设备坐标 (NDC)
    // NDC 范围: x ∈ [-1, 1], y ∈ [-1, 1]
    this.mouse.x = (event.clientX - rect.left) / rect.width * 2 - 1;
    this.mouse.y = -(event.clientY - rect.top) / rect.height * 2 + 1;

    // 从相机发射射线
    this.raycaster.setFromCamera(this.mouse, this.camera);

    // 计算射线与地面的交点
    const point = new THREE.Vector3();
    this.raycaster.ray.intersectPlane(this.groundPlane, point);

    return point;
  }

  /**
   * 将世界坐标转换为网格坐标
   * @param {THREE.Vector3} worldPos - 世界坐标位置
   * @returns {Object} 网格坐标 {col: number, row: number}
   * @private
   */
  _worldToGrid(worldPos) {
    const col = Math.floor(worldPos.x / GRID.CELL_SIZE);
    const row = Math.floor(worldPos.z / GRID.CELL_SIZE);

    return {
      col: col,
      row: row
    };
  }

  /**
   * 处理鼠标移动事件
   * 计算悬停的网格并触发回调
   * @param {MouseEvent} event - 鼠标事件对象
   * @private
   */
  _handleMouseMove(event) {
    // 获取射线与地面的交点
    const intersection = this._getIntersection(event);

    if (!intersection) {
      return;
    }

    // 转换为网格坐标
    const { col, row } = this._worldToGrid(intersection);

    // 触发悬停回调
    if (this.onCellHover) {
      this.onCellHover(col, row);
    }
  }

  /**
   * 处理左键点击事件
   * 判断点击的是网格还是背景，并触发相应回调
   * @param {MouseEvent} event - 鼠标事件对象
   * @private
   */
  _handleLeftClick(event) {
    // 获取射线与地面的交点
    const intersection = this._getIntersection(event);

    if (!intersection) {
      // 点击了背景（没有与地面相交）
      if (this.onBackgroundClick) {
        this.onBackgroundClick();
      }
      return;
    }

    // 转换为网格坐标
    const { col, row } = this._worldToGrid(intersection);

    // 检查是否在有效网格范围内
    if (col >= 0 && col < GRID.COLS && row >= 0 && row < GRID.ROWS) {
      // 点击了有效网格
      if (this.onCellClick) {
        this.onCellClick(col, row);
      }
    } else {
      // 点击了网格外的背景
      if (this.onBackgroundClick) {
        this.onBackgroundClick();
      }
    }
  }

  /**
   * 处理右键点击事件
   * 触发右键回调（通常用于取消操作或显示上下文菜单）
   * @private
   */
  _handleRightClick() {
    if (this.onRightClick) {
      this.onRightClick();
    }
  }

  /**
   * 处理窗口大小变化
   * 代理给渲染器的 handleResize 方法
   * @private
   */
  _handleResize() {
    this.renderer.handleResize();
  }

  /**
   * 销毁输入控制器
   * 移除所有事件监听器
   */
  destroy() {
    this.container.removeEventListener('mousemove', this._onMouseMove);
    this.container.removeEventListener('click', this._onLeftClick);
    this.container.removeEventListener('contextmenu', this._onContextMenu);
    this.container.removeEventListener('contextmenu', this._onRightClick);
    window.removeEventListener('resize', this._onResize);
  }
}
