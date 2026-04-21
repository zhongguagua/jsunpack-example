/**
 * User Input Controller
 * Handles mouse interaction events (move, click, right-click menu)
 * Provides raycasting and coordinate conversion functionality
 *
 * Features:
 * - Mouse movement detection (hover highlighting)
 * - Left click handling (grid selection/building)
 * - Right click handling (cancel/context menu)
 * - Raycasting (screen coordinates to world coordinates)
 * - Coordinate conversion (world coordinates to grid coordinates)
 * - Window resize proxy
 *
 * Callback interface:
 * - onCellClick(col, row) - Grid cell click callback
 * - onCellHover(col, row) - Grid cell hover callback
 * - onRightClick() - Right click callback
 * - onBackgroundClick() - Background click callback
 *
 * Original code logic or class name before decompilation: `class u`
 */

import * as THREE from 'three';
import { GRID } from '../../config/GameConstants.js';

export default class InputController {
  /**
   * Create an InputController instance
   * @param {SceneManager} renderer - Scene manager instance
   * @param {HTMLElement} container - Container DOM element
   */
  constructor(renderer, container) {
    /** @type {SceneManager} Scene manager instance */
    this.renderer = renderer;

    /** @type {HTMLElement} Container element */
    this.container = container;

    /** @type {THREE.PerspectiveCamera} Camera instance (from renderer) */
    this.camera = renderer.camera;

    /** @type {THREE.Scene} Scene instance (from renderer) */
    this.scene = renderer.scene;

    /** @type {THREE.Raycaster} Raycaster for mouse picking */
    this.raycaster = new THREE.Raycaster();

    /** @type {THREE.Vector2} Normalized device coordinates (NDC) */
    this.mouse = new THREE.Vector2();

    /** @type {THREE.Plane} Ground plane for raycasting */
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    /** @type {Function|null} Grid cell click callback function */
    this.onCellClick = null;

    /** @type {Function|null} Grid cell hover callback function */
    this.onCellHover = null;

    /** @type {Function|null} Right click callback function */
    this.onRightClick = null;

    /** @type {Function|null} Background click callback function */
    this.onBackgroundClick = null;

    // Bind event handlers to instance
    this._onMouseMove = this._handleMouseMove.bind(this);
    this._onLeftClick = this._handleLeftClick.bind(this);
    this._onRightClick = this._handleRightClick.bind(this);
    this._onContextMenu = event => event.preventDefault(); // Prevent default context menu
    this._onResize = this._handleResize.bind(this);

    // Register event listeners
    this.container.addEventListener('mousemove', this._onMouseMove);
    this.container.addEventListener('click', this._onLeftClick);
    this.container.addEventListener('contextmenu', this._onContextMenu);
    this.container.addEventListener('contextmenu', this._onRightClick);
    window.addEventListener('resize', this._onResize);
  }

  /**
   * Get the intersection point of the mouse ray with the ground plane
   * Converts screen coordinates to world coordinates
   * @param {MouseEvent} event - Mouse event object
   * @returns {THREE.Vector3|null} World coordinate intersection point, or null if no intersection
   * @private
   */
  _getIntersection(event) {
    // Get the container's bounding rectangle
    const rect = this.container.getBoundingClientRect();

    // Convert screen coordinates to normalized device coordinates (NDC)
    // NDC range: x in [-1, 1], y in [-1, 1]
    this.mouse.x = (event.clientX - rect.left) / rect.width * 2 - 1;
    this.mouse.y = -(event.clientY - rect.top) / rect.height * 2 + 1;

    // Cast ray from camera
    this.raycaster.setFromCamera(this.mouse, this.camera);

    // Calculate ray-ground plane intersection
    const point = new THREE.Vector3();
    this.raycaster.ray.intersectPlane(this.groundPlane, point);

    return point;
  }

  /**
   * Convert world coordinates to grid coordinates
   * @param {THREE.Vector3} worldPos - World coordinate position
   * @returns {Object} Grid coordinates {col: number, row: number}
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
   * Handle mouse move event
   * Calculate the hovered grid cell and trigger callback
   * @param {MouseEvent} event - Mouse event object
   * @private
   */
  _handleMouseMove(event) {
    // Get ray-ground intersection point
    const intersection = this._getIntersection(event);

    if (!intersection) {
      return;
    }

    // Convert to grid coordinates
    const { col, row } = this._worldToGrid(intersection);

    // Trigger hover callback
    if (this.onCellHover) {
      this.onCellHover(col, row);
    }
  }

  /**
   * Handle left click event
   * Determine whether the click is on a grid cell or background, and trigger the corresponding callback
   * @param {MouseEvent} event - Mouse event object
   * @private
   */
  _handleLeftClick(event) {
    // Get ray-ground intersection point
    const intersection = this._getIntersection(event);

    if (!intersection) {
      // Clicked on background (no intersection with ground)
      if (this.onBackgroundClick) {
        this.onBackgroundClick();
      }
      return;
    }

    // Convert to grid coordinates
    const { col, row } = this._worldToGrid(intersection);

    // Check if within valid grid bounds
    if (col >= 0 && col < GRID.COLS && row >= 0 && row < GRID.ROWS) {
      // Clicked on a valid grid cell
      if (this.onCellClick) {
        this.onCellClick(col, row);
      }
    } else {
      // Clicked on background outside the grid
      if (this.onBackgroundClick) {
        this.onBackgroundClick();
      }
    }
  }

  /**
   * Handle right click event
   * Trigger right click callback (typically used for cancel operations or context menu)
   * @private
   */
  _handleRightClick() {
    if (this.onRightClick) {
      this.onRightClick();
    }
  }

  /**
   * Handle window resize
   * Delegate to the renderer's handleResize method
   * @private
   */
  _handleResize() {
    this.renderer.handleResize();
  }

  /**
   * Destroy the input controller
   * Remove all event listeners
   */
  destroy() {
    this.container.removeEventListener('mousemove', this._onMouseMove);
    this.container.removeEventListener('click', this._onLeftClick);
    this.container.removeEventListener('contextmenu', this._onContextMenu);
    this.container.removeEventListener('contextmenu', this._onRightClick);
    window.removeEventListener('resize', this._onResize);
  }
}
