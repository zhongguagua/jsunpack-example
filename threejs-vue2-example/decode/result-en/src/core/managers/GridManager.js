/**
 * Grid Data Manager
 * Manages the grid state of the tower defense map, path marking, tower placement and removal logic
 *
 * Features:
 * - Grid initialization (2D array)
 * - Path marking (mark enemy walking path)
 * - Build check (check if building is allowed)
 * - Tower management (place, remove, query)
 * - Coordinate conversion (grid coordinates to world coordinates)
 * - Data reset
 *
 * Grid status codes:
 * - 0: Empty land (buildable)
 * - 1: Enemy path (not buildable)
 * - 2: Tower built
 *
 * Original code logic or class name before decompilation: `class m`
 */

import * as THREE from 'three';

export default class GridManager {
  /**
   * Create grid manager instance
   * @param {number} cols - Number of grid columns
   * @param {number} rows - Number of grid rows
   * @param {number} cellSize - Size of each grid cell (world coordinate units)
   */
  constructor(cols, rows, cellSize) {
    /** @type {number} Number of grid columns */
    this.cols = cols;

    /** @type {number} Number of grid rows */
    this.rows = rows;

    /** @type {number} Size of each grid cell */
    this.cellSize = cellSize;

    /** @type {number[][]} 2D grid array, stores the state of each cell */
    this.cells = [];

    /** @type {Object<string, Object>} Tower mapping table, key is string in "col,row" format */
    this.towerMap = {};

    // Initialize grid data
    this._initCells();
  }

  /**
   * Initialize grid data
   * Create a rows x cols 2D array, all cells initially set to 0 (empty land)
   * @private
   */
  _initCells() {
    this.cells = [];

    for (let row = 0; row < this.rows; row++) {
      this.cells[row] = [];

      for (let col = 0; col < this.cols; col++) {
        this.cells[row][col] = 0; // 0 indicates empty land
      }
    }
  }

  /**
   * Mark enemy path
   * Mark all cells on the path as 1 (not buildable)
   * @param {Array<Object>} pathPoints - Array of path points, each point contains {x, z} grid coordinates
   */
  markPath(pathPoints) {
    // Iterate each segment of the path
    for (let i = 0; i < pathPoints.length - 1; i++) {
      const start = pathPoints[i];
      const end = pathPoints[i + 1];

      // Mark this path segment
      this._markSegment(start, end);
    }
  }

  /**
   * Mark path segment
   * Uses a Bresenham line algorithm variant to mark cells between two points
   * @param {Object} start - Start point {x, z}
   * @param {Object} end - End point {x, z}
   * @private
   */
  _markSegment(start, end) {
    // Calculate direction (-1, 0, or 1)
    const dx = Math.sign(end.x - start.x);
    const dz = Math.sign(end.z - start.z);

    let x = start.x;
    let z = start.z;

    // Move step by step from start to end
    while (x !== end.x || z !== end.z) {
      // Mark current cell (if within valid range)
      if (x >= 0 && x < this.cols && z >= 0 && z < this.rows) {
        this.cells[z][x] = 1; // 1 indicates enemy path
      }

      // Move along the path direction
      if (x !== end.x) {
        x += dx;
      } else if (z !== end.z) {
        z += dz;
      }
    }

    // Mark end point
    if (end.x >= 0 && end.x < this.cols && end.z >= 0 && end.z < this.rows) {
      this.cells[end.z][end.x] = 1;
    }
  }

  /**
   * Check if building is allowed at specified position
   * @param {number} col - Column index
   * @param {number} row - Row index
   * @returns {boolean} Whether building is allowed
   */
  canBuild(col, row) {
    // Boundary check
    if (col < 0) return false;
    if (col >= this.cols) return false;
    if (row < 0) return false;
    if (row >= this.rows) return false;

    // Check cell state (0 indicates empty land, can build)
    return this.cells[row][col] === 0;
  }

  /**
   * Place tower at specified position
   * @param {number} col - Column index
   * @param {number} row - Row index
   * @param {Object} tower - Tower object
   */
  placeTower(col, row, tower) {
    this.cells[row][col] = 2; // 2 indicates tower built
    this.towerMap[`${col},${row}`] = tower;
  }

  /**
   * Remove tower at specified position
   * @param {number} col - Column index
   * @param {number} row - Row index
   */
  removeTower(col, row) {
    this.cells[row][col] = 0; // Restore to empty land
    delete this.towerMap[`${col},${row}`];
  }

  /**
   * Get tower object at specified position
   * @param {number} col - Column index
   * @param {number} row - Row index
   * @returns {Object|null} Tower object, returns null if not present
   */
  getTowerAt(col, row) {
    return this.towerMap[`${col},${row}`] || null;
  }

  /**
   * Convert grid coordinates to world coordinates
   * @param {number} col - Column index
   * @param {number} row - Row index
   * @returns {THREE.Vector3} World coordinate position
   */
  getWorldPosition(col, row) {
    // Calculate world coordinates of cell center point
    return new THREE.Vector3(
      col * this.cellSize + this.cellSize / 2,
      0,
      row * this.cellSize + this.cellSize / 2
    );
  }

  /**
   * Reset grid data
   * Clear all cells and tower mapping table
   */
  reset() {
    this._initCells();
    this.towerMap = {};
  }
}
