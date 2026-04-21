/**
 * 3D Scene Manager
 * Responsible for initializing and managing Three.js Scene, Camera, Renderer, Lights, and Atmosphere
 * Handles render loop, window resizing, and resource cleanup
 *
 * Features:
 * - Scene initialization (background, fog)
 * - Camera configuration (perspective projection, position control)
 * - Renderer setup (shadows, tone mapping, anti-aliasing)
 * - Lighting system (ambient light, directional light, fill light)
 * - Environment elements (ground, hills, particle system)
 * - Render loop (idle render, standard render)
 * - Window adaptation
 * - Resource management (destroy/cleanup)
 *
 * Original code logic or class name before decompilation: `class p` (module 7588)
 */

import * as THREE from 'three';
import { CAMERA, COLOR } from '../config/GameConstants.js';

export default class SceneManager {
  /**
   * Create a SceneManager instance
   * @param {HTMLElement} container - DOM element containing the render canvas
   */
  constructor(container) {
    /** @type {HTMLElement} Container element for the Three.js canvas */
    this.container = container;

    /** @type {THREE.Scene|null} Three.js scene object */
    this.scene = null;

    /** @type {THREE.PerspectiveCamera|null} Perspective camera object */
    this.camera = null;

    /** @type {THREE.WebGLRenderer|null} WebGL renderer object */
    this.renderer = null;

    /** @type {THREE.Clock} Clock object for calculating frame delta time */
    this.clock = new THREE.Clock();

    /** @type {boolean} Whether idle render is active (render loop when game is not started) */
    this._idleRenderActive = true;

    // Initialize scene components
    this._initScene();
    this._initCamera();
    this._initRenderer();
    this._initLights();
    this._initAtmosphere();

    // Start idle render loop
    this._idleRender();
  }

  /**
   * Initialize the Three.js scene
   * Set background color and fog effect
   * @private
   */
  _initScene() {
    // Create scene object
    this.scene = new THREE.Scene();

    // Set scene background color to sky color
    this.scene.background = new THREE.Color(COLOR.SKY);

    // Add fog effect with same color as sky, near distance 25, far distance 90
    this.scene.fog = new THREE.Fog(COLOR.FOG, 25, 90);
  }

  /**
   * Initialize perspective camera
   * Set camera parameters based on GameConstants configuration
   * @private
   */
  _initCamera() {
    // Calculate container aspect ratio
    const aspect = this.container.clientWidth / this.container.clientHeight;

    // Create perspective camera using FOV, NEAR, FAR from GameConstants
    this.camera = new THREE.PerspectiveCamera(
      CAMERA.FOV,
      aspect,
      CAMERA.NEAR,
      CAMERA.FAR
    );

    // Set camera initial position
    this.camera.position.set(
      CAMERA.INITIAL_POS.x,
      CAMERA.INITIAL_POS.y,
      CAMERA.INITIAL_POS.z
    );

    // Set camera look-at target point
    this.camera.lookAt(
      CAMERA.LOOK_AT.x,
      CAMERA.LOOK_AT.y,
      CAMERA.LOOK_AT.z
    );
  }

  /**
   * Initialize WebGL renderer
   * Configure anti-aliasing, tone mapping, shadows, and other render parameters
   * @private
   */
  _initRenderer() {
    // Create WebGL renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true, // Enable anti-aliasing
      powerPreference: "high-performance" // Prefer high-performance GPU
    });

    // Set renderer size to container size
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);

    // Set pixel ratio, max 2 (avoid performance issues on high DPI devices)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Set tone mapping to ACES Filmic
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;

    // Set tone mapping exposure
    this.renderer.toneMappingExposure = 1.1;

    // Enable shadow mapping
    this.renderer.shadowMap.enabled = true;

    // Set shadow type to PCF soft shadows
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Add the renderer's canvas element to the container
    this.container.appendChild(this.renderer.domElement);
  }

  /**
   * Initialize scene lights
   * Add ambient light, main directional light, and fill lights
   * @private
   */
  _initLights() {
    // Create hemisphere light (simulates sky and ground ambient light)
    // Sky color: 3359829 (light blue), Ground color: 0.4 (intensity)
    const hemiLight = new THREE.HemisphereLight(3359829, 0.4);
    this.scene.add(hemiLight);

    // Create main directional light (simulates sunlight)
    const mainDirLight = new THREE.DirectionalLight(16772829, 1.2);
    mainDirLight.position.set(25, 45, 15);
    mainDirLight.castShadow = true;

    // Configure shadow parameters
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

    // Create second hemisphere light as fill light
    // Top color: 6719658, Bottom color: 2241297, Intensity: 0.5
    const fillHemiLight = new THREE.HemisphereLight(6719658, 2241297, 0.5);
    fillHemiLight.position.set(0, 30, 0);
    this.scene.add(fillHemiLight);

    // Create fill directional light (from the left)
    const fillDirLight1 = new THREE.DirectionalLight(8952251, 0.3);
    fillDirLight1.position.set(-20, 20, -10);
    this.scene.add(fillDirLight1);

    // Create fill directional light (from behind)
    const fillDirLight2 = new THREE.DirectionalLight(16772829, 0.25);
    fillDirLight2.position.set(0, 10, -30);
    this.scene.add(fillDirLight2);
  }

  /**
   * Initialize scene environment (ground)
   * Create ground, hills, atmospheric particles, and other environment elements
   * @private
   */
  _initAtmosphere() {
    // Create 200x200 ground plane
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

    // Create decorative hills
    this.createHills();

    // Create atmospheric particle system
    this._createAtmosphereParticles();
  }

  /**
   * Create decorative hills in the scene
   * Uses cylinder geometry with Y-axis scaling to form hill shapes
   * @private
   */
  createHills() {
    // Hill configuration data
    const hills = [{
      x: -45,
      z: -20,
      r: 18, // Radius
      h: 6,  // Height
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

    // Create mesh for each hill
    hills.forEach(hill => {
      // Use cylinder geometry with Y-axis scaling to create hill shape
      const geometry = new THREE.CylinderGeometry(hill.r, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2);
      const material = new THREE.MeshStandardMaterial({
        color: hill.color,
        roughness: 1,
        metalness: 0,
        flatShading: true // Use flat shading for low-poly style
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(hill.x, -0.3, hill.z);
      mesh.scale.y = hill.h / hill.r; // Adjust height by scaling Y-axis
      this.scene.add(mesh);
    });
  }

  /**
   * Create atmospheric particle system
   * Create 60 floating particles with sine wave animation for atmosphere
   * @private
   */
  _createAtmosphereParticles() {
    const particleCount = 60;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    // Store base positions and phases for particles
    this._particleBasePositions = [];

    for (let i = 0; i < particleCount; i++) {
      // Randomly distribute particle positions
      const x = (Math.random() - 0.3) * 80;
      const y = Math.random() * 12 + 1;
      const z = (Math.random() - 0.2) * 60;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      // Record base position and random phase
      this._particleBasePositions.push({
        x: x,
        y: y,
        z: z,
        phase: Math.random() * Math.PI * 2 // Phase offset for each particle
      });
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: COLOR.PARTICLE_COLOR,
      size: 0.2,
      transparent: true,
      opacity: 0.5,
      sizeAttenuation: true, // Particle size attenuates with distance
      depthWrite: false // Disable depth write for transparency effect
    });

    this._ambientParticles = new THREE.Points(geometry, material);
    this.scene.add(this._ambientParticles);

    // Create reflective ground plane (120x120)
    const reflectGeometry = new THREE.PlaneGeometry(120, 120);
    reflectGeometry.rotateX(-Math.PI / 2);

    const reflectMaterial = new THREE.MeshStandardMaterial({
      color: 1122833, // Dark blue
      transparent: true,
      opacity: 0.15,
      side: THREE.DoubleSide // Double-sided rendering
    });

    const reflectPlane = new THREE.Mesh(reflectGeometry, reflectMaterial);
    reflectPlane.position.set(20, -0.2, 14);
    this.scene.add(reflectPlane);
  }

  /**
   * Update atmospheric particle animation
   * Use sine wave functions to create particle floating effects
   * @param {number} deltaTime - Delta time (seconds)
   */
  updateAtmosphere(deltaTime) {
    if (this._ambientParticles) {
      const positions = this._ambientParticles.geometry.attributes.position.array;
      const time = Date.now() * 0.001;

      for (let i = 0; i < this._particleBasePositions.length; i++) {
        const base = this._particleBasePositions[i];

        // Use sine waves with different frequencies for natural floating effects
        positions[i * 3] = base.x + Math.sin(time + base.phase) * 0.5;
        positions[i * 3 + 1] = base.y + Math.sin(time * 0.7 + base.phase * 1.3) * 0.8;
        positions[i * 3 + 2] = base.z + Math.cos(time * 0.5 + base.phase) * 0.5;
      }

      // Mark position attribute as needing update
      this._ambientParticles.geometry.attributes.position.needsUpdate = true;
    }
  }

  /**
   * Standard render method
   * Stop idle render loop and perform a single render
   */
  render() {
    this._idleRenderActive = false;
    this.renderer.render(this.scene, this.camera);
  }

  /**
   * Idle render loop
   * Continuously render the scene when the game is not started, for scene animation display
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
   * Handle window resize
   * Update camera aspect ratio and renderer size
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
   * Destroy the scene manager
   * Clean up all resources and release memory
   */
  destroy() {
    this._idleRenderActive = false;

    // Remove the renderer's canvas element from the DOM
    if (this.renderer && this.renderer.domElement) {
      this.container.removeChild(this.renderer.domElement);
    }

    // Release renderer resources
    if (this.renderer) {
      this.renderer.dispose();
    }
  }
}
