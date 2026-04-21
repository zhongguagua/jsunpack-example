/**
 * Map Manager Module
 * Responsible for building and managing the 3D visual elements of the tower defense game map, including terrain generation, path visualization, grid system,
 * highlight display, range indicators, start and end point markers, etc. This class integrates grid data management and 3D rendering to provide a complete visual representation of the map.
 *
 * Original code logic or class name before decompilation: `class g`
 */

import GridManager from './GridManager.js';
import PathManager from './PathManager.js';
import { GRID, COLOR, MAP_PATH, TOWER_STATS } from '../../config/GameConstants.js';

/**
 * Map Manager Class
 * Manages all 3D visual elements of the game map, including terrain, paths, grid, markers, etc.
 */
export default class MapManager {
  /**
   * Constructor
   * @param {THREE.Scene} scene - Three.js scene object
   */
  constructor(scene) {
    /** @type {THREE.Scene} Scene reference */
    this.scene = scene;

    /** @type {GridManager} Grid manager */
    this.grid = new GridManager(GRID.COLS, GRID.ROWS, GRID.CELL_SIZE);

    /** @type {PathManager} Path manager */
    this.path = new PathManager();

    /** @type {THREE.Group} Map object group container */
    this.mapGroup = new THREE.Group();

    /** @type {THREE.Mesh} Highlight mesh (mouse hover indicator) */
    this.highlightMesh = null;

    /** @type {THREE.Mesh} Range circle (displays tower attack range) */
    this.rangeCircle = null;

    /** @type {number} Animation time accumulator */
    this.time = 0;

    // Build all map elements
    this._buildTerrain();
    this._buildPath();
    this._buildGridOverlay();
    this._buildMarkers();
    this._buildHighlight();
    this._buildRangeCircle();

    // Add map group to scene
    this.scene.add(this.mapGroup);
  }

  /**
   * Create checkerboard texture
   * Uses Canvas 2D API to draw a checkerboard pattern for terrain surface
   * @param {number} size - Texture size (pixels)
   * @param {number} cols - Number of columns
   * @param {number} rows - Number of rows
   * @param {string} color1 - First color (hex string)
   * @param {string} color2 - Second color (hex string)
   * @returns {THREE.CanvasTexture} Checkerboard texture
   */
  _createCheckerboardTexture(size, cols, rows, color1, color2) {
    // Create canvas element
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    // Calculate the size of each tile
    const tileWidth = size / cols;
    const tileHeight = size / rows;

    // Draw checkerboard pattern
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        // Checkerboard pattern: use first color when (row + col) is even
        const isColor1 = (row + col) % 2 === 0;
        ctx.fillStyle = isColor1 ? color1 : color2;
        ctx.fillRect(col * tileWidth, row * tileHeight, tileWidth, tileHeight);
      }
    }

    // Create Three.js texture
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.WrapMode;
    texture.wrapT = THREE.WrapMode;

    return texture;
  }

  /**
   * Build terrain
   * Create checkerboard textured ground, surrounding borders, and corner decorations
   */
  _buildTerrain() {
    // Calculate terrain dimensions
    const mapWidth = GRID.COLS * GRID.CELL_SIZE;
    const mapHeight = GRID.ROWS * GRID.CELL_SIZE;

    // Create checkerboard texture (20 columns, 14 rows, alternating dark green and light green)
    const terrainTexture = this._createCheckerboardTexture(512, 20, 14, '#2a4a28', '#244222');
    terrainTexture.repeat.set(1, 1);

    // Create ground geometry
    const terrainGeometry = new THREE.PlaneGeometry(mapWidth, mapHeight, 20, 14);
    terrainGeometry.rotateX(-Math.PI / 2); // Rotate to horizontal

    // Add random height perturbation to ground vertices for natural unevenness effect
    const positionAttribute = terrainGeometry.attributes.position;
    for (let i = 0; i < positionAttribute.count; i++) {
      const y = positionAttribute.getY(i);
      // Only add perturbation to vertices close to ground level
      if (Math.abs(y) < 0.01) {
        positionAttribute.setY(i, (Math.random() - 0.5) * 0.04);
      }
    }
    terrainGeometry.computeVertexNormals();

    // Create ground material
    const terrainMaterial = new THREE.MeshStandardMaterial({
      map: terrainTexture,
      roughness: 0.9,    // Roughness
      metalness: 0       // Metalness
    });

    // Create ground mesh
    const terrainMesh = new THREE.Mesh(terrainGeometry, terrainMaterial);
    terrainMesh.position.set(mapWidth / 2, 0, mapHeight / 2);
    terrainMesh.receiveShadow = true; // Receive shadows
    this.mapGroup.add(terrainMesh);

    // Create border material
    const borderMaterial = new THREE.MeshStandardMaterial({
      color: 3811866,         // Dark gray (decimal RGB)
      roughness: 0.85,
      metalness: 0.1
    });

    // Create bottom border
    const bottomBorder = new THREE.Mesh(
      new THREE.BoxGeometry(mapWidth + 3, 0.4, 1.5),
      borderMaterial
    );
    bottomBorder.position.set(mapWidth / 2, 0.2, mapHeight + 0.75);
    bottomBorder.receiveShadow = true;
    this.mapGroup.add(bottomBorder);

    // Create top border
    const topBorder = new THREE.Mesh(
      new THREE.BoxGeometry(mapWidth + 3, 0.4, 1.5),
      borderMaterial
    );
    topBorder.position.set(mapWidth / 2, 0.2, -0.75);
    topBorder.receiveShadow = true;
    this.mapGroup.add(topBorder);

    // Create right border
    const rightBorder = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.4, mapHeight + 3),
      borderMaterial
    );
    rightBorder.position.set(mapWidth + 0.75, 0.2, mapHeight / 2);
    rightBorder.receiveShadow = true;
    this.mapGroup.add(rightBorder);

    // Create left border
    const leftBorder = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.4, mapHeight + 3),
      borderMaterial
    );
    leftBorder.position.set(-0.75, 0.2, mapHeight / 2);
    leftBorder.receiveShadow = true;
    this.mapGroup.add(leftBorder);

    // Create corner decorations (cylinders)
    const cornerGeometry = new THREE.CylinderGeometry(0.3, 0.35, 0.8, 8);
    const cornerMaterial = new THREE.MeshStandardMaterial({
      color: 4864554,         // Brown
      roughness: 0.7,
      metalness: 0.15
    });

    // Positions of four corners
    const cornerPositions = [
      [-0.75, mapHeight + 0.75],  // Bottom-left
      [mapWidth + 0.75, mapHeight + 0.75],  // Bottom-right
      [-0.75, -0.75],             // Top-left
      [mapWidth + 0.75, -0.75]    // Top-right
    ];

    cornerPositions.forEach(([x, z]) => {
      const corner = new THREE.Mesh(cornerGeometry, cornerMaterial);
      corner.position.set(x, 0.4, z);
      corner.castShadow = true;
      this.mapGroup.add(corner);
    });
  }

  /**
   * Build enemy path
   * Mark grid path and create path visualization effects
   */
  _buildPath() {
    const pathPoints = MAP_PATH;

    // Mark path in grid manager
    this.grid.markPath(pathPoints);

    // Create visualization for each path segment
    for (let i = 0; i < pathPoints.length - 1; i++) {
      const start = pathPoints[i];
      const end = pathPoints[i + 1];
      this._buildPathSegment(start, end);
    }
  }

  /**
   * Build single path segment
   * Create three-layer path effect: bottom dark path, middle light center line, top edge lines
   * @param {Object} start - Start point grid coordinates {x, z}
   * @param {Object} end - End point grid coordinates {x, z}
   */
  _buildPathSegment(start, end) {
    // Calculate grid distance of path segment
    const deltaX = end.x - start.x;
    const deltaZ = end.z - start.z;
    const length = (Math.abs(deltaX) + Math.abs(deltaZ)) * GRID.CELL_SIZE;

    // Determine if horizontal or vertical path
    const isHorizontal = Math.abs(deltaX) > 0;

    // Calculate world coordinates of path center point
    const centerX = (start.x + end.x) / 2 * GRID.CELL_SIZE + GRID.CELL_SIZE / 2;
    const centerZ = (start.z + end.z) / 2 * GRID.CELL_SIZE + GRID.CELL_SIZE / 2;

    // Calculate path width
    const pathWidth = isHorizontal ? length : GRID.CELL_SIZE * 0.95;
    const pathDepth = isHorizontal ? GRID.CELL_SIZE * 0.95 : length;

    // ===== Bottom layer: Dark path =====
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

    // ===== Middle layer: Light center line =====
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

    // ===== Top layer: Edge lines on both sides =====
    const edgeThickness = 0.12;
    const edgeColor = COLOR.PATH_EDGE;

    if (isHorizontal) {
      // Edges for horizontal path (front and back)
      const edgeGeometry = new THREE.BoxGeometry(length, 0.12, edgeThickness);
      const edgeMaterial = new THREE.MeshStandardMaterial({
        color: edgeColor,
        roughness: 0.8,
        metalness: 0.05
      });

      // Front edge
      const frontEdge = new THREE.Mesh(edgeGeometry, edgeMaterial);
      frontEdge.position.set(centerX, 0.06, centerZ + GRID.CELL_SIZE * 0.48);
      frontEdge.receiveShadow = true;
      this.mapGroup.add(frontEdge);

      // Back edge (clone of front edge)
      const backEdge = frontEdge.clone();
      backEdge.position.z = centerZ - GRID.CELL_SIZE * 0.48;
      this.mapGroup.add(backEdge);
    } else {
      // Edges for vertical path (left and right)
      const edgeGeometry = new THREE.BoxGeometry(edgeThickness, 0.12, length);
      const edgeMaterial = new THREE.MeshStandardMaterial({
        color: edgeColor,
        roughness: 0.8,
        metalness: 0.05
      });

      // Left edge
      const leftEdge = new THREE.Mesh(edgeGeometry, edgeMaterial);
      leftEdge.position.set(centerX + GRID.CELL_SIZE * 0.48, 0.06, centerZ);
      leftEdge.receiveShadow = true;
      this.mapGroup.add(leftEdge);

      // Right edge (clone of left edge)
      const rightEdge = leftEdge.clone();
      rightEdge.position.x = centerX - GRID.CELL_SIZE * 0.48;
      this.mapGroup.add(rightEdge);
    }
  }

  /**
   * Build grid overlay
   * Draw semi-transparent grid lines to assist player positioning
   */
  _buildGridOverlay() {
    // Create line material
    const lineMaterial = new THREE.LineBasicMaterial({
      color: COLOR.GRID_LINE,
      transparent: true,
      opacity: 0.2
    });

    const mapWidth = GRID.COLS * GRID.CELL_SIZE;
    const mapHeight = GRID.ROWS * GRID.CELL_SIZE;

    // Draw vertical lines (column separators)
    for (let i = 0; i <= GRID.COLS; i++) {
      const points = [
        new THREE.Vector3(i * GRID.CELL_SIZE, 0.02, 0),
        new THREE.Vector3(i * GRID.CELL_SIZE, 0.02, mapHeight)
      ];
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      this.mapGroup.add(new THREE.Line(geometry, lineMaterial));
    }

    // Draw horizontal lines (row separators)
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
   * Build start and end point markers
   * Start point: Rotating ring + Floating sphere + Vertical pole
   * End point: Base platform + 4 corner pillars + Rotating ring + Flag
   */
  _buildMarkers() {
    // ===== Start point marker =====
    // Calculate start point position
    const spawnWorldPos = this.grid.getWorldPosition(
      Math.max(0, MAP_PATH[0].x),
      MAP_PATH[0].z
    );
    const spawnX = MAP_PATH[0].x < 0 ? -GRID.CELL_SIZE / 2 : spawnWorldPos.x;
    const spawnZ = spawnWorldPos.z;

    // Create rotating ring (TorusGeometry)
    const spawnRingGeometry = new THREE.TorusGeometry(0.8, 0.12, 8, 24);
    spawnRingGeometry.rotateX(Math.PI / 2); // Rotate to horizontal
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
    this.spawnRing = spawnRing; // Save reference for animation

    // Create floating sphere (cylinder)
    const spawnOrbGeometry = new THREE.CylinderGeometry(0.3, 12, 8);
    const spawnOrbMaterial = new THREE.MeshStandardMaterial({
      color: 16729156,         // Gold
      transparent: true,
      opacity: 0.6
    });
    const spawnOrb = new THREE.Mesh(spawnOrbGeometry, spawnOrbMaterial);
    spawnOrb.position.set(spawnX, 0.5, spawnZ);
    this.mapGroup.add(spawnOrb);
    this.spawnOrb = spawnOrb; // Save reference for animation

    // Create vertical pole
    const spawnPoleGeometry = new THREE.CylinderGeometry(0.08, 0.08, 1.8, 6);
    const spawnPoleMaterial = new THREE.MeshStandardMaterial({
      color: 5583667,          // Dark brown
      roughness: 0.6,
      metalness: 0.3
    });
    const spawnPole = new THREE.Mesh(spawnPoleGeometry, spawnPoleMaterial);
    spawnPole.position.set(spawnX, 0.9, spawnZ);
    spawnPole.castShadow = true;
    this.mapGroup.add(spawnPole);

    // ===== End point marker =====
    // Calculate end point position
    const endPathPoint = MAP_PATH[MAP_PATH.length - 1];
    const endWorldPos = this.grid.getWorldPosition(
      Math.min(GRID.COLS - 1, endPathPoint.x),
      endPathPoint.z
    );
    const endX = endPathPoint.x >= GRID.COLS ?
      GRID.COLS * GRID.CELL_SIZE + GRID.CELL_SIZE / 2 :
      endWorldPos.x;
    const endZ = endWorldPos.z;

    // Create base platform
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

    // Create 4 corner pillars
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

    // Create rotating ring (TorusGeometry)
    const baseRingGeometry = new THREE.TorusGeometry(1.2, 0.08, 8, 24);
    baseRingGeometry.rotateX(Math.PI / 2);
    const baseRingMaterial = new THREE.MeshStandardMaterial({
      color: 4491519,          // Blue-gray
      transparent: true,
      opacity: 0.4
    });
    const baseRing = new THREE.Mesh(baseRingGeometry, baseRingMaterial);
    baseRing.position.set(endX, 0.1, endZ);
    this.mapGroup.add(baseRing);
    this.baseRing = baseRing; // Save reference for animation

    // Create flag pole
    const flagPoleGeometry = new THREE.CylinderGeometry(0.04, 0.04, 2.5, 6);
    const flagPoleMaterial = new THREE.MeshStandardMaterial({
      color: 11184844,         // Silver
      roughness: 0.4,
      metalness: 0.7
    });
    const flagPole = new THREE.Mesh(flagPoleGeometry, flagPoleMaterial);
    flagPole.position.set(endX, 1.25, endZ);
    flagPole.castShadow = true;
    this.mapGroup.add(flagPole);

    // Create flag (PlaneGeometry)
    const flagGeometry = new THREE.PlaneGeometry(0.8, 0.5);
    const flagMaterial = new THREE.MeshStandardMaterial({
      color: 4491519,          // Blue-gray
      emissive: 1122884,       // Dark blue
      emissiveIntensity: 0.5,
      roughness: 0.7,
      metalness: 0.2,
      side: THREE.DoubleSide
    });
    const flag = new THREE.Mesh(flagGeometry, flagMaterial);
    flag.position.set(endX + 0.4, 2.3, endZ);
    this.mapGroup.add(flag);
    this.flag = flag; // Save reference for animation
  }

  /**
   * Build highlight mesh
   * Create semi-transparent plane for mouse hover indication
   */
  _buildHighlight() {
    const highlightGeometry = new THREE.PlaneGeometry(GRID.CELL_SIZE, GRID.CELL_SIZE);
    highlightGeometry.rotateX(-Math.PI / 2); // Rotate to horizontal

    const highlightMaterial = new THREE.MeshStandardMaterial({
      color: COLOR.GRID_HIGHLIGHT,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    this.highlightMesh = new THREE.Mesh(highlightGeometry, highlightMaterial);
    this.highlightMesh.visible = false; // Initially hidden
    this.highlightMesh.position.y = 0.05;
    this.mapGroup.add(this.highlightMesh);
  }

  /**
   * Build range circle
   * Create ring for displaying tower attack range
   */
  _buildRangeCircle() {
    const rangeGeometry = new THREE.RingGeometry(4.9, 5, 48);
    rangeGeometry.rotateX(-Math.PI / 2); // Rotate to horizontal

    const rangeMaterial = new THREE.MeshStandardMaterial({
      color: COLOR.RANGE_CIRCLE,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    this.rangeCircle = new THREE.Mesh(rangeGeometry, rangeMaterial);
    this.rangeCircle.visible = false; // Initially hidden
    this.rangeCircle.position.y = 0.08;
    this.mapGroup.add(this.rangeCircle);
  }

  /**
   * Highlight specified grid cell
   * @param {number} col - Column index
   * @param {number} row - Row index
   */
  highlightCell(col, row) {
    // Boundary check
    if (col < 0 || col >= GRID.COLS || row < 0 || row >= GRID.ROWS) {
      this.highlightMesh.visible = false;
      return;
    }

    // Get world coordinates
    const worldPos = this.grid.getWorldPosition(col, row);
    this.highlightMesh.position.x = worldPos.x;
    this.highlightMesh.position.z = worldPos.z;
    this.highlightMesh.visible = true;

    // Change color based on buildability status
    const canBuild = this.grid.canBuild(col, row);
    this.highlightMesh.material.color.setHex(
      canBuild ? COLOR.GRID_HIGHLIGHT : COLOR.RANGE_CIRCLE_INVALID
    );
  }

  /**
   * Show build preview range
   * @param {string} towerType - Tower type (arrow, cannon, ice, lightning, sniper)
   */
  showPlacementRange(towerType) {
    const towerStats = TOWER_STATS[towerType];
    if (!towerStats) {
      return;
    }

    // Get level 1 tower attack range
    const range = towerStats.range[0];
    this._updateRangeCircle(range, null);
  }

  /**
   * Show built tower's attack range
   * @param {Object} tower - Tower object
   */
  showTowerRange(tower) {
    if (!tower) {
      return;
    }

    // Get attack range for the corresponding level
    const towerStats = TOWER_STATS[tower.type];
    const range = towerStats.range[tower.level];
    this._updateRangeCircle(range, tower);
  }

  /**
   * Update range circle
   * @param {number} radius - Range radius
   * @param {Object} tower - Tower object (optional, for positioning)
   */
  _updateRangeCircle(radius, tower) {
    // Create new ring geometry (inner radius slightly smaller than outer radius to avoid depth conflict)
    const innerRadius = Math.max(0.01, radius - 0.15);
    this.rangeCircle.geometry.dispose();
    this.rangeCircle.geometry = new THREE.RingGeometry(innerRadius, radius, 48);
    this.rangeCircle.geometry.rotateX(-Math.PI / 2);

    // If tower object is provided, set position
    if (tower) {
      this.rangeCircle.position.x = tower.mesh.position.x;
      this.rangeCircle.position.z = tower.mesh.position.z;
    }

    this.rangeCircle.visible = true;
  }

  /**
   * Hide range circle and highlight mesh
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
   * Check if building is allowed at specified position
   * @param {number} col - Column index
   * @param {number} row - Row index
   * @returns {boolean} Whether building is allowed
   */
  canBuild(col, row) {
    return this.grid.canBuild(col, row);
  }

  /**
   * Place tower at specified position
   * @param {number} col - Column index
   * @param {number} row - Row index
   * @param {Object} tower - Tower object
   */
  placeTower(col, row, tower) {
    this.grid.placeTower(col, row, tower);
  }

  /**
   * Remove tower at specified position
   * @param {number} col - Column index
   * @param {number} row - Row index
   */
  removeTower(col, row) {
    this.grid.removeTower(col, row);
  }

  /**
   * Get tower object at specified position
   * @param {number} col - Column index
   * @param {number} row - Row index
   * @returns {Object|null} Tower object or null
   */
  getTowerAt(col, row) {
    return this.grid.getTowerAt(col, row);
  }

  /**
   * Update animation effects
   * @param {number} deltaTime - Time delta (seconds)
   */
  update(deltaTime) {
    // Accumulate time
    this.time += deltaTime;

    // Rotate spawn ring
    if (this.spawnRing) {
      this.spawnRing.rotation.z += deltaTime * 1.5;
    }

    // Float spawn sphere + opacity blink
    if (this.spawnOrb) {
      this.spawnOrb.position.y = 0.5 + Math.sin(this.time * 3) * 0.15;
      this.spawnOrb.material.opacity = 0.4 + Math.sin(this.time * 4) * 0.2;
    }

    // Blink base ring
    if (this.baseRing) {
      this.baseRing.material.opacity = 0.25 + Math.sin(this.time * 2) * 0.15;
    }

    // Sway flag
    if (this.flag) {
      this.flag.rotation.y = Math.sin(this.time * 2) * 0.1;
    }
  }

  /**
   * Reset map data
   * Clear all towers and re-mark path
   */
  reset() {
    this.grid.reset();
    this.grid.markPath(MAP_PATH);
  }
}
