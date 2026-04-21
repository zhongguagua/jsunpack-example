/**
 * Path Manager
 * Handles interpolation calculations for enemy movement paths, supports getting positions and directions by progress or distance
 *
 * Features:
 * - Build path data from configuration
 * - Get position by progress (0-1)
 * - Get position by distance
 * - Get movement direction at specified distance
 * - Path length calculation
 *
 * Data structures:
 * - waypoints: Grid coordinate path points [{x, z}, ...]
 * - worldPoints: World coordinate path points [Vector3, ...]
 * - segmentLengths: Length of each segment [number, ...]
 * - cumulativeLengths: Cumulative lengths [0, L1, L1+L2, ...]
 * - totalLength: Total path length
 *
 * Original code logic or class name before decompilation: `class w`
 */

import * as THREE from 'three';
import { MAP_PATH, GRID } from '../../config/GameConstants.js';

export default class PathManager {
  /**
   * Create path manager instance
   * Automatically loads path configuration from GameConstants
   */
  constructor() {
    /** @type {Array<{x: number, z: number}>} Grid coordinate path points */
    this.waypoints = [];

    /** @type {Array<THREE.Vector3>} World coordinate path points */
    this.worldPoints = [];

    /** @type {number} Total path length */
    this.totalLength = 0;

    /** @type {number[]} Length of each path segment */
    this.segmentLengths = [];

    /** @type {number[]} Cumulative length array, for quick positioning */
    this.cumulativeLengths = [];

    // Build path data from configuration
    this._buildFromConfig();
  }

  /**
   * Build path data from configuration
   * Convert grid coordinates to world coordinates, calculate each segment length and total length
   * @private
   */
  _buildFromConfig() {
    // Get path points from configuration (grid coordinates)
    this.waypoints = MAP_PATH.map(point => ({
      x: point.x,
      z: point.z
    }));

    // Convert grid coordinates to world coordinates
    this.worldPoints = this.waypoints.map(point => {
      return new THREE.Vector3(
        point.x * GRID.CELL_SIZE + GRID.CELL_SIZE / 2,
        0.5, // Slightly above ground (0.3)
        point.z * GRID.CELL_SIZE + GRID.CELL_SIZE / 2
      );
    });

    // Initialize length arrays
    this.segmentLengths = [];
    this.cumulativeLengths = [0];
    this.totalLength = 0;

    // Calculate each segment length and cumulative length
    for (let i = 0; i < this.worldPoints.length - 1; i++) {
      const segmentLength = this.worldPoints[i].distanceTo(this.worldPoints[i + 1]);

      this.segmentLengths.push(segmentLength);
      this.totalLength += segmentLength;
      this.cumulativeLengths.push(this.totalLength);
    }
  }

  /**
   * Get position by progress
   * @param {number} progress - Progress value (0.0 - 1.0)
   * @returns {THREE.Vector3} World coordinate position corresponding to the progress
   */
  getPositionAtProgress(progress) {
    // Convert progress to distance
    const distance = progress * this.totalLength;

    return this.getPositionAtDistance(distance);
  }

  /**
   * Get position by distance
   * Calculate position at specified distance on the path using linear interpolation
   * @param {number} distance - Distance from start point
   * @returns {THREE.Vector3} World coordinate position corresponding to the distance
   */
  getPositionAtDistance(distance) {
    // Boundary check: distance <= 0, return start point
    if (distance <= 0) {
      return this.worldPoints[0].clone();
    }

    // Boundary check: distance >= total length, return end point
    if (distance >= this.totalLength) {
      return this.worldPoints[this.worldPoints.length - 1].clone();
    }

    // Find the path segment where the distance falls
    for (let i = 0; i < this.segmentLengths.length; i++) {
      // Check if distance is within current segment
      if (distance <= this.cumulativeLengths[i + 1]) {
        // Calculate interpolation parameter within current segment (0.0 - 1.0)
        const segmentStartDistance = this.cumulativeLengths[i];
        const t = (distance - segmentStartDistance) / this.segmentLengths[i];

        // Linear interpolation to calculate position
        return new THREE.Vector3().lerpVectors(
          this.worldPoints[i],
          this.worldPoints[i + 1],
          t
        );
      }
    }

    // Default return end point (should theoretically not reach here)
    return this.worldPoints[this.worldPoints.length - 1].clone();
  }

  /**
   * Get movement direction at specified distance
   * Obtain direction vector by calculating position difference between current distance and slightly further distance
   * @param {number} distance - Distance from start point
   * @returns {THREE.Vector3} Normalized direction vector
   */
  getDirectionAtDistance(distance) {
    // Get current position
    const currentPos = this.getPositionAtDistance(distance);

    // Get position slightly ahead (offset by 0.1 units)
    const nextPos = this.getPositionAtDistance(distance + 0.1);

    // Calculate direction vector and normalize
    return nextPos.sub(currentPos).normalize();
  }
}
