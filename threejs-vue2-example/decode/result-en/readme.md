# 3D Tower Defense Game (Castle Defense) - Decompilation Project

## Project Overview

This is a Webpack-bundled **3D Tower Defense Game** built with **Vue.js 2.x** for the UI and **Three.js** for 3D rendering. Players must build defense towers on a 20x14 grid map to fend off 20 waves of enemy invasions.

### Core Features

- **5 Tower Types**: Arrow Tower (fast single target), Cannon Tower (splash damage), Ice Tower (slow effect), Lightning Tower (chain damage), Sniper Tower (long range high damage)
- **5 Enemy Types**: Normal, Fast, Tank, Flying, Boss - each with different HP, speed, and rewards
- **Wave System**: 20 carefully designed waves with increasing difficulty
- **Tower Upgrade System**: Each tower can be upgraded up to level 3, improving damage, range, and fire rate
- **3D Visual Effects**: Dynamic terrain, particle effects, lighting and shadow rendering
- **Complete Game Loop**: Ready, playing, paused, victory, and defeat state management

### Use Cases

This project is suitable for learning 3D game development, Three.js rendering techniques, Vue.js component architecture, and JavaScript reverse engineering.

---

## Decompilation Notes

### Availability Disclaimer

This project is from a **complete decompilation** of `webcrack.js` and is **only suitable for**:
- Reading code and understanding game logic
- Learning how Three.js and Vue.js are used together
- Studying reverse engineering techniques
- **Not guaranteed** to build and run directly
- **Not guaranteed** to have complete dependency environment
- Code may contain incomplete decompilation or inferred errors

### Decompilation Statistics

| Item | Count | Description |
|------|-------|-------------|
| **Total Restored Files** | **42** | Including .js and .vue files |
| **Directory Depth** | **4 levels** | src -> entities/towers and deeper directories |
| **Identified Modules** | **27** | From chunk_blueprints.json statistics |
| **Third-party Libraries** | **2 core libraries** | Vue 2.7.16, Three.js 0.160.0 |
| **Core Symbol Mappings** | **15+** | Symbols with confidence >= 0.7 |
| **Original Code Lines** | **4,579** | webcrack.js single file |
| **Game Constants** | **10+ categories** | GAME_STATE, TOWER, ENEMY, etc. |

---

## Quick Guide

### Project Entry Points

**Main entry file**: `src/main.js`
- Vue application startup point, disables production tips, mounts to `#app` DOM element

**Root component**: `src/App.vue`
- Top-level container component, contains only one `<TowerDefense>` child component

**Game main container**: `src/components/TowerDefense.vue`
- Top-level component integrating game logic and UI
- Manages game state (READY/PLAYING/PAUSED/GAMEOVER/VICTORY)
- Initializes Game instance and sets callbacks

### Recommended Reading Path

#### Phase 1: Understand Core Architecture (Required)

1. **`src/config/GameConstants.js`** - Game constants configuration
   - **Why read first**: Contains all game values, state enums, tower and enemy attributes - the "data dictionary" for the entire game

2. **`src/core/EventBus.js`** - Event bus
   - **Why read first**: Core mechanism for decoupling component communication, understanding event-driven architecture

3. **`src/core/Game.js`** - Game main controller
   - **Why read first**: Game state machine, lifecycle management, entity coordination - the "brain"

#### Phase 2: 3D Rendering System

4. **`src/core/SceneManager.js`** - 3D scene manager
   - Initializes Scene, Camera, Renderer, Lights
   - Handles render loop and window resizing

5. **`src/core/managers/MapManager.js`** - Map manager
   - Builds 3D terrain, path visualization, grid system
   - Handles tower placement preview and range indicators

#### Phase 3: Game Entities

6. **`src/entities/towers/Tower.js`** - Tower base class
   - Parent class for all towers, defines level system, target finding, attack logic

7. **`src/entities/Enemy.js`** - Enemy base class
   - Enemy movement, HP management, health bar display, slow effect

8. **`src/entities/projectiles/Projectile.js`** - Projectile base class
   - Projectile flight, collision detection, resource cleanup

#### Phase 4: UI Components

9. **`src/components/HUD.vue`** - Heads-Up Display
   - Displays gold, lives, wave, score

10. **`src/components/TowerPanel.vue`** - Tower panel
    - Tower selection interface, tower upgrade/sell interface

### Key Logic Entry Points

- **Game start**: `src/core/Game.js` `start()` method
- **Per-frame update**: `src/core/Game.js` `_update()` method
- **Tower building**: `src/core/Game.js` `_placeTower()` method
- **Enemy damage handling**: `src/core/Game.js` `_handleProjectileHit()` method

---

## Directory Structure

```
result/
├─ src/
│  ├─ App.vue                          // Vue root component, application entry container
│  ├─ main.js                          // Vue application startup code, mounts to #app
│  │
│  ├─ config/                          // Configuration files directory
│  │  ├─ GameConstants.js              // Game core constants (state, grid, camera, player, tower, enemy, color, path)
│  │  └─ WaveConfig.js                 // 20 waves enemy configuration data
│  │
│  ├─ core/                            // Core systems directory
│  │  ├─ EventBus.js                   // Event bus, implements publish-subscribe pattern
│  │  ├─ Game.js                       // Game main controller, state machine, lifecycle, entity management
│  │  ├─ SceneManager.js               // 3D scene manager, initializes Three.js scene/camera/renderer
│  │  │
│  │  ├─ controllers/
│  │  │  └─ InputController.js         // User input controller, handles mouse interaction and raycasting
│  │  │
│  │  └─ managers/                     // Managers directory
│  │     ├─ EffectManager.js           // Effect manager, particle explosions, lightning chains, hit effects
│  │     ├─ GridManager.js             // Grid data management, tower placement/removal logic
│  │     ├─ MapManager.js              // Map manager, 3D terrain building, path visualization, highlighting
│  │     ├─ PathManager.js             // Path manager, enemy movement path interpolation
│  │     └─ WaveManager.js             // Wave manager, wave lifecycle, enemy spawn queue
│  │
│  ├─ entities/                        // Game entities directory
│  │  ├─ Enemy.js                      // Enemy base class, HP, movement, health bar, slow effect
│  │  │
│  │  ├─ enemies/                      // Enemy type implementations
│  │  │  ├─ NormalEnemy.js             // Normal enemy, cube shape, medium stats
│  │  │  ├─ FastEnemy.js               // Fast enemy, cone shape, high speed low HP
│  │  │  ├─ TankEnemy.js               // Tank enemy, large cube, high HP low speed
│  │  │  ├─ FlyingEnemy.js             // Flying enemy, cylinder + wings, aerial movement
│  │  │  └─ BossEnemy.js               // Boss enemy, super large cube + rings, ultra-high HP
│  │  │
│  │  ├─ towers/                       // Tower type implementations
│  │  │  ├─ Tower.js                   // Tower base class, level system, target finding, attack logic
│  │  │  ├─ ArrowTower.js              // Arrow tower, octagonal base + four decorative pillars, fast single target
│  │  │  ├─ CannonTower.js             // Cannon tower, rotating turret, splash damage
│  │  │  ├─ IceTower.js                // Ice tower, crystal + rotating ice shards, slow effect
│  │  │  ├─ LightningTower.js          // Lightning tower, rotating coils + light orbs, chain damage
│  │  │  └─ SniperTower.js             // Sniper tower, long barrel + scope, long range high damage
│  │  │
│  │  └─ projectiles/                  // Projectile type implementations
│  │     ├─ Projectile.js              // Projectile base class, flight, collision, resource cleanup
│  │     ├─ ArrowProjectile.js         // Arrow tower projectile, arrow shape, faces target
│  │     ├─ CannonProjectile.js        // Cannon tower projectile, dark gray cylinder, splash damage
│  │     ├─ IceProjectile.js           // Ice tower projectile, blue cone, spinning animation
│  │     ├─ LightningProjectile.js     // Lightning tower projectile, transparent material, instant hit
│  │     └─ SniperProjectile.js        // Sniper tower projectile, elongated cylinder, high speed
│  │
│  ├─ factories/                       // Factory classes directory
│  │  ├─ TowerFactory.js               // Tower factory, creates tower instances by type
│  │  └─ EnemyFactory.js               // Enemy factory, creates enemy instances by type
│  │
│  ├─ components/                      // Vue components directory
│  │  ├─ TowerDefense.vue              // Game main container component, state management, event coordination
│  │  ├─ HUD.vue                       // Heads-Up Display component, gold, lives, wave, score
│  │  ├─ TowerPanel.vue                // Tower panel component, tower selection, upgrade, sell interface
│  │  ├─ StartScreen.vue               // Start screen component, title, game description, tower preview
│  │  └─ GameOverScreen.vue            // Game over screen, victory/defeat, score, waves
│  │
│  └─ polyfill/                        // Webpack runtime directory
│     ├─ webpack-runtime.js            // Webpack module loader (require function)
│     ├─ webpack-chunk-loader.js       // Webpack async chunk loader
│     ├─ webpack-utils.js              // Webpack utility functions (s.r, s.d, s.o, etc.)
│     └─ webpack-bootstrap.js          // Webpack application startup entry
│
└─ package.json                        // Project configuration, identified third-party dependencies
```

---

## Project Detailed Description

### Tech Stack and Architecture

#### Core Frameworks

| Technology | Version | Purpose |
|------------|---------|---------|
| **Vue.js** | 2.7.16 | UI framework, component-based interface development |
| **Three.js** | 0.160.0 | 3D rendering engine, WebGL rendering |
| **Webpack** | 5.90.0 | Module bundler |

#### Architecture Pattern

This project uses a **layered architecture** + **event-driven** pattern:

```
┌─────────────────────────────────────┐
│   Presentation Layer (UI)           │
│   Vue Components (HUD, TowerPanel)  │
└─────────────────────────────────────┘
                ↕ Event notifications
┌─────────────────────────────────────┐
│   Application Layer (Game Logic)    │
│   Game.js + EventBus (Event Bus)    │
└─────────────────────────────────────┘
                ↕ Calls
┌─────────────────────────────────────┐
│   Domain Layer (Game Entities)      │
│   Tower / Enemy / Projectile        │
└─────────────────────────────────────┘
                ↕ Dependencies
┌─────────────────────────────────────┐
│   Infrastructure Layer (3D Engine)  │
│   SceneManager / MapManager         │
│   Three.js (Scene, Camera, Renderer)│
└─────────────────────────────────────┘
```

#### Data Flow

1. **User Input** -> InputController (mouse/keyboard events)
2. **Event Bus** -> EventBus.emit() -> Listener response
3. **Game Logic** -> Game._update() -> Entity updates
4. **3D Rendering** -> SceneManager.render() -> Three.js render loop
5. **UI Update** -> Vue reactive data -> Component re-render

---

### Module Descriptions

#### Configuration Module

**`src/config/GameConstants.js`**
- **Responsibility**: Define all game constant configurations
- **Key exports**:
  - `GAME_STATE`: Game state enum (READY/PLAYING/PAUSED/GAMEOVER/VICTORY)
  - `GRID`: Grid configuration (20 columns x 14 rows, cell size 2)
  - `CAMERA`: Camera parameters (FOV 55, initial position, zoom limits)
  - `PLAYER`: Player initial resources (250 gold, 20 lives)
  - `TOWER` / `TOWER_STATS`: 5 tower types and attributes (damage, range, fire rate, cost)
  - `ENEMY` / `ENEMY_STATS`: 5 enemy types and attributes (HP, speed, reward)
  - `COLOR`: Color constants (sky, ground, path, UI)
  - `MAP_PATH`: Enemy path coordinates (28 key points)

**`src/config/WaveConfig.js`**
- **Responsibility**: Define 20 waves of enemy configurations
- **Data structure**: Each wave contains enemy type array, count, spawn interval, bonus gold

#### Core Systems

**`src/core/EventBus.js`**
- **Responsibility**: Implement publish-subscribe pattern, decouple component communication
- **Key methods**:
  - `on(event, callback)`: Subscribe to event
  - `emit(event, ...args)`: Trigger event
  - `off(event, callback)`: Unsubscribe
  - `clear()`: Clear all events
- **Use cases**: Game class notifies UI to update gold, lives, waves

**`src/core/Game.js`**
- **Responsibility**: Game main controller, state machine, lifecycle, entity management
- **Key methods**:
  - `start()`: Start game, initialize wave manager
  - `pause()` / `resume()`: Pause/resume game
  - `_update(deltaTime)`: Per-frame update, coordinate all entities
  - `_placeTower(gridX, gridY, towerType)`: Place tower
  - `upgradeTower()` / `sellTower()`: Upgrade/sell tower
  - `_handleProjectileHit(projectile, enemy)`: Handle projectile hits (splash, slow, chain)
  - `_gameOver()` / `_victory()`: Game over/victory determination
- **Dependencies**: SceneManager, MapManager, WaveManager, EffectManager, TowerFactory, EnemyFactory

**`src/core/SceneManager.js`**
- **Responsibility**: 3D scene manager, initialize Three.js environment
- **Key methods**:
  - `_initScene()`: Create Scene, set background color and fog
  - `_initCamera()`: Create PerspectiveCamera, FOV 55
  - `_initRenderer()`: Create WebGLRenderer, enable shadows and antialiasing
  - `_initLights()`: Add HemisphereLight and DirectionalLight (with shadows)
  - `render()`: Render loop, calls renderer.render()
  - `handleResize()`: Window resize handling
- **Dependencies**: Three.js (d), GameConstants (h)

**`src/core/managers/MapManager.js`**
- **Responsibility**: Map 3D visual construction, terrain, path, grid, highlighting, range indicators
- **Key methods**:
  - `_buildTerrain()`: Create ground (checkerboard texture)
  - `_buildPath()`: Build enemy path 3D visualization
  - `_buildGridOverlay()`: Create grid overlay
  - `_buildMarkers()`: Create start and end markers
  - `highlightCell(gridX, gridY)`: Highlight selected grid cell
  - `showPlacementRange(towerType)` / `showTowerRange(tower)`: Display build/attack range circles
  - `canBuild(gridX, gridY)`: Check if building is allowed
  - `placeTower(gridX, gridY, tower)` / `removeTower(gridX, gridY)`: Place/remove tower
- **Dependencies**: GridManager (m), PathManager (w), Three.js geometry and material classes

**`src/core/managers/WaveManager.js`**
- **Responsibility**: Wave lifecycle management, enemy spawn queue
- **Key methods**:
  - `_prepareQueue(waveIndex)`: Prepare wave enemy spawn queue
  - `startNextWave()`: Start next wave
  - `update(deltaTime)`: Update spawn timer
  - `reset()`: Reset to first wave
- **State machine**: waiting -> spawning -> active -> complete
- **Dependencies**: WaveConfig (y), EnemyFactory, Game class gold and enemies

**`src/core/managers/EffectManager.js`**
- **Responsibility**: Visual effects management, particle explosions, lightning chains, hit effects
- **Key methods**:
  - `createExplosion(position, color)`: Create colored particle explosion effect
  - `createHitEffect(position, weaponType)`: Create weapon hit effect
  - `createDeathEffect(position, enemyType)`: Create enemy death effect (particles + flash orb)
  - `createLightningBolt(start, end)`: Create lightning chain effect (polyline + outer glow)
  - `update(deltaTime)`: Update all effect animations (particle movement, opacity fade, scaling)
  - `clear()`: Clear all effects
- **Dependencies**: Three.js Points, BufferGeometry, TorusGeometry

#### Game Entities

**`src/entities/towers/Tower.js`**
- **Responsibility**: Tower base class, level system, stat application, target finding, attack logic
- **Key methods**:
  - `constructor(gridX, gridY, towerType, scene)`: Constructor, initialize level and stats
  - `_applyStats()`: Apply damage, range, fire rate based on level
  - `_buildMesh()`: Create 3D model (overridden by subclasses)
  - `_findTarget()`: Find enemies within range (prioritize earliest entry)
  - `_lookAtTarget(target)`: Aim at target (subclasses can override, e.g., cannon independently rotates turret)
  - `_fire()`: Fire projectile (overridden by subclasses, creates different projectiles)
  - `upgrade()`: Upgrade to next level (max level 3)
  - `getSplashRadius()` / `getSlowFactor()` / `getChainCount()`: Get special attributes (cannon/ice/lightning)
  - `destroy()`: Clean up 3D resources
- **Level system**: Each level increases 15% damage, 10% range, 12% fire rate
- **Dependencies**: GameConstants, Three.js

**`src/entities/Enemy.js`**
- **Responsibility**: Enemy base class, HP, movement, health bar, slow effect
- **Key methods**:
  - `constructor(enemyType, scene)`: Constructor, reads attributes from ENEMY_STATS
  - `_buildMesh()`: Create 3D model (overridden by subclasses)
  - `_buildHpBar()`: Create health bar (CanvasTexture + Sprite)
  - `update(deltaTime)`: Per-frame update, move along path, update health bar
  - `takeDamage(damage)`: Take damage, triggers EventBus.emit('enemy-killed') when HP <= 0
  - `applySlow(factor, duration)`: Apply slow effect, restore speed after duration
  - `destroy()`: Clean up 3D resources
- **Movement logic**: Interpolate position based on MAP_PATH, supports flight height
- **Dependencies**: PathManager, GameConstants, Three.js

**`src/entities/projectiles/Projectile.js`**
- **Responsibility**: Projectile base class, flight, collision detection, resource cleanup
- **Key methods**:
  - `constructor(scene, position, target, damage, speed, type, tower)`: Constructor
  - `_buildMesh()`: Create 3D model (overridden by subclasses, e.g., arrow shape, cylinder shape)
  - `update(deltaTime)`: Per-frame update, move toward target, detect collision (distance < 0.5)
  - `destroy()`: Remove Mesh from Scene, release Geometry and Material
- **Collision detection**: Uses `position.distanceTo(target.position)` to determine
- **Dependencies**: Three.js CylinderGeometry, MeshStandardMaterial

#### UI Components

**`src/components/TowerDefense.vue`**
- **Responsibility**: Game main container component, state management, event coordination
- **data**:
  - `gameState`: Game state (READY/PLAYING/PAUSED/GAMEOVER/VICTORY)
  - `gold`, `lives`, `score`: Player resources
  - `waveInfo`: Wave information (current, total, remaining)
  - `selectedTower`: Selected tower object
- **methods**:
  - `initGame()`: Initialize Game instance, set callback functions (onStateChange, onGoldChange, etc.)
  - `startGame()`: Calls game.start()
  - `togglePause()`: Toggle pause state
  - `selectTowerType(type)`: Select tower type
  - `upgradeTower()` / `sellTower()`: Upgrade/sell selected tower
  - `startNextWave()`: Start next wave
- **Lifecycle**:
  - `mounted()`: Initialize game, listen for keyboard events (ESC to pause)
  - `beforeDestroy()`: Destroy game instance, remove event listeners
- **Dependencies**: Game (j), HUD, TowerPanel, StartScreen, GameOverScreen

**`src/components/HUD.vue`**
- **Responsibility**: Heads-Up Display, real-time information panel
- **props**: gold, lives, score, wave (includes current, total, remaining)
- **Events**:
  - `@startWave`: Click "Next Wave" button
  - `@pause`: Click "Pause" button
- **UI Elements**:
  - Gold display (star icon)
  - Lives display (heart icon)
  - Wave display (current wave / total waves 20)
  - Score display (thousand-separator formatting)
  - Remaining enemy count
  - Next wave button (only shown during waiting or complete phase)
  - Pause button

**`src/components/TowerPanel.vue`**
- **Responsibility**: Tower panel, build and upgrade management interface
- **Two view modes**:
  1. **Tower selection view**: Displays cards for 5 tower types (icon, name, cost), disables unaffordable towers based on gold
  2. **Selected tower info view**: Displays selected tower's name, level, damage/range/fire rate stat bars (percentage visualization), upgrade button (max level 3), sell button (returns 60% of total cost)
- **computed**:
  - `towerTypes`: 5 tower type configuration array (generated from TOWER_TYPES)
  - `getDamagePercent()` / `getRangePercent()` / `getFireRatePercent()`: Stat percentages (current value / level 1 value * 100)
  - `getUpgradeCost()`: Upgrade cost (tower cost * level)
  - `getSellValue()`: Sell value (total cost * 0.6)
- **Events**:
  - `@select-type`: Select tower type
  - `@upgrade`: Upgrade tower
  - `@sell`: Sell tower

**`src/components/StartScreen.vue`**
- **Responsibility**: Start screen, game launch screen
- **UI Elements**:
  - Dynamic background effects (grid + scanline)
  - Game title group ("TOWER DEFENSE" badge + "Castle Defense" main title + "CASTLE DEFENSE" subtitle)
  - Game description ("Build defense towers and fend off enemy invasions!")
  - Tower preview area (displays icon, name, description for 5 tower types)
  - Controls guide (LMB select/place tower, RMB cancel placement, ESC pause game)
  - Start button (with click animation and glow effects)
- **Events**: `@start`: Click start button

**`src/components/GameOverScreen.vue`**
- **Responsibility**: Game over screen, result display
- **props**: score, wave, victory (boolean)
- **UI Elements**:
  - Dynamic background effects (grid + scanline)
  - Title ("Victory!" / "Castle Fallen", switches style based on victory status)
  - Final score display (thousand-separator formatting)
  - Statistics (waves cleared / total waves 20)
  - Play again button (with glow effect, switches style based on victory status)
- **Events**: `@restart`: Click play again button

#### Factory Classes

**`src/factories/TowerFactory.js`**
- **Responsibility**: Create corresponding tower instances based on tower type string
- **Method**: `create(gridX, gridY, towerType, scene)`
- **Supported tower types**: arrow (ArrowTower), cannon (CannonTower), ice (IceTower), lightning (LightningTower), sniper (SniperTower)

**`src/factories/EnemyFactory.js`**
- **Responsibility**: Create corresponding enemy instances based on enemy type enum
- **Method**: `create(enemyType, scene)`
- **Supported enemy types**: normal (NormalEnemy), fast (FastEnemy), tank (TankEnemy), flying (FlyingEnemy), boss (BossEnemy)

---

### Core Data Flow

#### Game Startup Flow

```
main.js (Vue startup)
  |
App.vue (root component mounted)
  |
TowerDefense.vue (mounted hook)
  |
Game.initGame() (initialize game)
  |
SceneManager._initScene/_initCamera/_initRenderer/_initLights (initialize 3D environment)
  |
MapManager._buildTerrain/_buildPath/_buildGridOverlay (build map)
  |
WaveManager.reset() (reset to first wave)
  |
StartScreen.vue displayed (waiting for player to click start)
```

#### Tower Building Flow

```
User clicks grid
  |
InputController._handleLeftClick (mouse left click event)
  |
SceneManager._getIntersection (raycasting detection)
  |
SceneManager._worldToGrid (world coordinates -> grid coordinates)
  |
MapManager.canBuild(gridX, gridY) (check if buildable)
  |
Game._placeTower(gridX, gridY, towerType) (place tower)
  |
TowerFactory.create() (create tower instance)
  |
MapManager.placeTower(gridX, gridY, tower) (update map data)
  |
Game.gold -= tower cost (deduct gold)
  |
EventBus.emit('gold-changed', newGold) (notify UI update)
  |
TowerPanel.vue gold display update (reactive update)
```

#### Projectile Firing and Hit Flow

```
Tower.update() (per-frame update)
  |
Tower._findTarget() (find enemies within range)
  |
Tower._fire() (fire projectile)
  |
Create Projectile instance (arrow/cannon/ice/lightning/sniper)
  |
Projectile.update(deltaTime) (per-frame position update)
  |
Detect collision (position.distanceTo(target.position) < 0.5)
  |
Hit or expired
  |
Game._handleProjectileHit(projectile, enemy) (handle hit)
  |
Determine projectile type:
  |-- Cannon: splash damage (getSplashRadius())
  |-- Ice: slow effect (enemy.applySlow())
  |-- Lightning: chain damage (_findChainTargets())
  |
enemy.takeDamage(damage) (enemy takes damage)
  |
EffectManager.createHitEffect() (create hit effect)
  |
Projectile.destroy() (cleanup projectile resources)
  |
If enemy.hp <= 0:
  |-- EffectManager.createDeathEffect() (create death effect)
  |-- Game.gold += enemy.reward (gain gold reward)
  |-- Game.score += enemy.bounty * waveIndex (gain score)
  |-- EventBus.emit('enemy-killed') (trigger enemy killed event)
```

#### Enemy Movement and Wave Flow

```
Player clicks "Next Wave" button
  |
Game.startNextWave()
  |
WaveManager.startNextWave() (start next wave)
  |
WaveManager._prepareQueue(waveIndex) (prepare enemy spawn queue)
  |
WaveManager.update(deltaTime) (update spawn timer)
  |
Spawn interval reached
  |
EnemyFactory.create(enemyType) (create enemy instance)
  |
enemy.update(deltaTime) (per-frame position update)
  |
Interpolate position based on MAP_PATH:
  |-- PathManager.getPositionAtProgress(progress)
  |-- progress += (speed * deltaTime) / pathTotalLength
  |-- Flying enemies add extra flight height
  |
If enemy.progress >= 1 (reached end):
  |-- Game.lives -= 1 (deduct lives)
  |-- EventBus.emit('lives-changed', newLives)
  |-- enemy.destroy() (cleanup enemy)
  |
If Game.lives <= 0:
  |-- Game._gameOver() (game defeat)
  |-- GameOverScreen.vue displayed (defeat screen)
  |
If all enemies spawned and eliminated:
  |-- WaveManager.waveIndex++ (enter next wave)
  |-- If waveIndex >= 20:
  |   |-- Game._victory() (game victory)
  |   |-- GameOverScreen.vue displayed (victory screen)
```

---

## Core Symbol Mapping Table

High-confidence symbols (confidence >= 0.7) extracted from `artifacts/symbols.json`:

| Obfuscated Name | Semantic Name | Type | File Location | Description |
|----------------|--------------|------|--------------|-------------|
| `webpackChunkdemo` | webpackChunkDemo | constant | webcrack.js:4571 | Webpack chunk loader for dynamic module loading |
| `s` | webpackRuntime | namespace | webcrack.js:4429 | Webpack runtime core object, includes module loading, export utility functions |
| `s.r` | exportMarker | function | webcrack.js:4525 | Mark module as ES6 module |
| `s.d` | exportDefiner | function | webcrack.js:4494 | Define module exports |
| `s.m` | moduleRegistry | constant | webcrack.js:4555 | Module registry, stores all loaded modules |
| `s.O` | chunkLoader | function | webcrack.js:4443 | Async load webpack chunk |
| `d` | THREE | namespace | webcrack.js:514 | Three.js core library reference (obfuscated name d) |
| `d.Z58` | THREE.Scene | class | webcrack.js:531 | Three.js Scene class |
| `d.ubm` | THREE.PerspectiveCamera | class | webcrack.js:537 | Three.js perspective camera class |
| `d.JeP` | THREE.WebGLRenderer | class | webcrack.js:542 | Three.js WebGL renderer class |
| `d.eaF` | THREE.Mesh | class | webcrack.js:299 | Three.js Mesh class |
| `d.Gu$` | THREE.CylinderGeometry | class | webcrack.js:293 | Three.js cylinder geometry class |
| `d.V9B` | THREE.MeshStandardMaterial | class | webcrack.js:294 | Three.js standard material class |
| `h` | GameConstants | constant | webcrack.js:472 | Game constants configuration (imported from module 6449) |
| `l` / `c` | EventBus | class | webcrack.js:474, 509 | Event bus class for inter-component communication |
| `p` | SceneManager | class | webcrack.js:515 | 3D scene manager, responsible for initializing Scene, Camera, Renderer |

**Three.js Class Name Complete Mapping Table** (from Instructions.md):

| Obfuscated Name | Original Name | Identification Basis |
|----------------|--------------|---------------------|
| `d.Z58` | `THREE.Scene` | Scene initialization context |
| `d.ubm` | `THREE.PerspectiveCamera` | Camera parameters (FOV, aspect, near, far) |
| `d.JeP` | `THREE.WebGLRenderer` | Renderer configuration |
| `d.eaF` | `THREE.Mesh` | Geometry + material parameters |
| `d.Gu$` | `THREE.CylinderGeometry` | Cylinder constructor params (0.05, 4, 4) |
| `d.V9B` | `THREE.MeshStandardMaterial` | Material configuration |
| `d.Q1f` | `THREE.Color` | Color construction |
| `d.jUj` | `THREE.Fog` | Fog construction |
| `d.zD7` | `THREE.Clock` | Clock object |
| `d.$p8` | `THREE.HemisphereLight` | Hemisphere light |
| `d.ZyN` | `THREE.DirectionalLight` | Directional light |

---

## Module Dependency Relationships

### Module Layered Dependency Graph

```
┌─────────────────────────────────────────────────────────┐
│   Presentation Layer (UI)                               │
│   ┌─────────────────────────────────────────────────┐   │
│   │ Vue Components (src/components/)                │   │
│   │ - TowerDefense.vue (main container)             │   │
│   │   |-- HUD.vue (heads-up display)                │   │
│   │   |-- TowerPanel.vue (tower panel)              │   │
│   │   |-- StartScreen.vue (start screen)            │   │
│   │   |-- GameOverScreen.vue (result screen)        │   │
│   └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
                        ↕ Event notifications
┌─────────────────────────────────────────────────────────┐
│   Application Layer (Game Logic)                        │
│   ┌─────────────────────────────────────────────────┐   │
│   │ src/core/                                       │   │
│   │ - Game.js (game main controller)                │   │
│   │   |-- EventBus.js (event bus)                   │   │
│   │   |-- managers/                                 │   │
│   │       |-- WaveManager.js (wave management)      │   │
│   │       |-- EffectManager.js (effect management)  │   │
│   └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
                        ↕ Calls
┌─────────────────────────────────────────────────────────┐
│   Domain Layer (Game Entities)                          │
│   ┌─────────────────────────────────────────────────┐   │
│   │ src/entities/                                   │   │
│   │ - towers/                                       │   │
│   │   |-- Tower.js (tower base class)               │   │
│   │   |-- ArrowTower.js (arrow tower)               │   │
│   │   |-- CannonTower.js (cannon tower)             │   │
│   │   |-- IceTower.js (ice tower)                   │   │
│   │   |-- LightningTower.js (lightning tower)       │   │
│   │   |-- SniperTower.js (sniper tower)             │   │
│   │ - enemies/                                      │   │
│   │   |-- NormalEnemy.js (normal enemy)             │   │
│   │   |-- FastEnemy.js (fast enemy)                 │   │
│   │   |-- TankEnemy.js (tank enemy)                 │   │
│   │   |-- FlyingEnemy.js (flying enemy)             │   │
│   │   |-- BossEnemy.js (boss enemy)                 │   │
│   │ - projectiles/                                  │   │
│   │   |-- Projectile.js (projectile base class)     │   │
│   │   |-- ArrowProjectile.js (arrow projectile)     │   │
│   │   |-- CannonProjectile.js (cannon projectile)   │   │
│   │   |-- IceProjectile.js (ice projectile)         │   │
│   │   |-- LightningProjectile.js (lightning proj.)  │   │
│   │   |-- SniperProjectile.js (sniper projectile)   │   │
│   │ - Enemy.js (enemy base class)                   │   │
│   └─────────────────────────────────────────────────┘   │
│   ┌─────────────────────────────────────────────────┐   │
│   │ src/factories/                                  │   │
│   │ - TowerFactory.js (tower factory)               │   │
│   │ - EnemyFactory.js (enemy factory)               │   │
│   └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
                        ↕ Dependencies
┌─────────────────────────────────────────────────────────┐
│   Infrastructure Layer (3D Engine)                      │
│   ┌─────────────────────────────────────────────────┐   │
│   │ src/core/                                       │   │
│   │ - SceneManager.js (scene manager)               │   │
│   │   |-- controllers/                              │   │
│   │   |   |-- InputController.js (input controller) │   │
│   │   |-- managers/                                 │   │
│   │       |-- MapManager.js (map manager)           │   │
│   │       |-- GridManager.js (grid manager)         │   │
│   │       |-- PathManager.js (path manager)         │   │
│   └─────────────────────────────────────────────────┘   │
│   ┌─────────────────────────────────────────────────┐   │
│   │ Three.js (Module 9318)                          │   │
│   │ - Scene, Camera, Renderer, Lights               │   │
│   │ - Geometry, Material, Mesh                      │   │
│   └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
                        ↕ Reads
┌─────────────────────────────────────────────────────────┐
│   Configuration Layer (Config)                          │
│   ┌─────────────────────────────────────────────────┐   │
│   │ src/config/                                     │   │
│   │ - GameConstants.js (game constants)             │   │
│   │ - WaveConfig.js (wave configuration)            │   │
│   └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

### Module Dependency Table

| Module | Upstream Dependencies | Downstream Dependents |
|--------|----------------------|----------------------|
| **GameConstants.js** | None | All modules (configuration data source) |
| **WaveConfig.js** | GameConstants | WaveManager |
| **EventBus.js** | None | Game, UI components |
| **SceneManager.js** | GameConstants, Three.js | Game, MapManager |
| **InputController.js** | GameConstants, Three.js | Game |
| **MapManager.js** | GridManager, PathManager, GameConstants, Three.js | Game |
| **GridManager.js** | GameConstants, Three.js | MapManager |
| **PathManager.js** | GameConstants, Three.js | MapManager, Enemy |
| **WaveManager.js** | WaveConfig, EnemyFactory, Game | Game |
| **EffectManager.js** | Three.js | Game |
| **Tower.js (base class)** | GameConstants, Three.js | All tower subclasses |
| **ArrowTower.js** | Tower.js, ArrowProjectile, GameConstants, Three.js | TowerFactory |
| **CannonTower.js** | Tower.js, CannonProjectile, GameConstants, Three.js | TowerFactory |
| **IceTower.js** | Tower.js, IceProjectile, GameConstants, Three.js | TowerFactory |
| **LightningTower.js** | Tower.js, LightningProjectile, GameConstants, Three.js | TowerFactory |
| **SniperTower.js** | Tower.js, SniperProjectile, GameConstants, Three.js | TowerFactory |
| **Projectile.js (base class)** | Three.js | All projectile subclasses, Tower |
| **ArrowProjectile.js** | Projectile, Three.js | ArrowTower |
| **CannonProjectile.js** | Projectile, Three.js | CannonTower |
| **IceProjectile.js** | Projectile, Three.js | IceTower |
| **LightningProjectile.js** | Projectile, Three.js | LightningTower |
| **SniperProjectile.js** | Projectile, Three.js | SniperTower |
| **Enemy.js (base class)** | PathManager, GameConstants, Three.js | All enemy subclasses, Game |
| **NormalEnemy.js** | Enemy, GameConstants, Three.js | EnemyFactory |
| **FastEnemy.js** | Enemy, GameConstants, Three.js | EnemyFactory |
| **TankEnemy.js** | Enemy, GameConstants, Three.js | EnemyFactory |
| **FlyingEnemy.js** | Enemy, GameConstants, Three.js | EnemyFactory |
| **BossEnemy.js** | Enemy, GameConstants, Three.js | EnemyFactory |
| **TowerFactory.js** | All tower classes, GameConstants | Game |
| **EnemyFactory.js** | All enemy classes, GameConstants | WaveManager, Game |
| **Game.js** | All core modules, all factories, GameConstants | TowerDefense.vue |
| **TowerDefense.vue** | Game, all UI components, GameConstants | App.vue |
| **HUD.vue** | None (pure display component) | TowerDefense.vue |
| **TowerPanel.vue** | GameConstants | TowerDefense.vue |
| **StartScreen.vue** | None (pure display component) | TowerDefense.vue |
| **GameOverScreen.vue** | None (pure display component) | TowerDefense.vue |
| **App.vue** | TowerDefense.vue | main.js |
| **main.js** | Vue, App.vue | Webpack entry |

---

## Third-Party Dependency Description

Third-party libraries identified from `package.json` and `chunk_blueprints.json`:

| Library | Version | Description |
|---------|---------|-------------|
| **vue** | ^2.7.16 | Frontend UI framework for building component-based interfaces, using Vue 2.x render functions and reactive system |
| **three** | ^0.160.0 | 3D rendering engine for WebGL rendering, providing Scene, Camera, Renderer, Geometry, Material and other 3D APIs |

### Development Dependencies (devDependencies)

| Library | Version | Description |
|---------|---------|-------------|
| **webpack** | ^5.90.0 | Module bundler, bundles source code into browser-executable files |
| **webpack-cli** | ^5.1.4 | Webpack command-line tool |
| **webpack-dev-server** | ^5.0.2 | Development server with hot reload support |
| **babel-loader** | ^9.1.3 | Babel loader, converts ES6+ to ES5 |
| **vue-loader** | ^15.11.1 | Vue single file component loader |
| **vue-template-compiler** | ^2.7.16 | Vue template compiler, compiles .vue templates to render functions |
| **css-loader** | ^6.10.0 | CSS loader |
| **eslint** | ^8.57.0 | JavaScript code linting tool |
| **eslint-plugin-vue** | ^9.22.0 | ESLint plugin for Vue files |

### Build Tools

- **@babel/core**, **@babel/preset-env**: Babel core, used for JavaScript syntax transformation
- **html-webpack-plugin**: Generates HTML files and automatically injects bundled JS

---

## Terminology and Key Concepts

### Business Domain Terminology

| Term | Description |
|------|-------------|
| **Tower Defense** | Game genre where players build defense towers to fend off enemy invasions in a strategy game |
| **Wave** | Game progresses in waves, each containing a group of enemies with increasing difficulty |
| **Grid** | 20x14 checkerboard where players build towers |
| **Path** | Fixed route enemies follow; players cannot build towers on the path |
| **Gold** | Player resource used to build and upgrade towers, earned by killing enemies |
| **Lives** | Player lives, deducted when enemies reach the end, game over when reaches zero |
| **Score** | Player score, earned by killing enemies, score = enemy reward x wave |
| **Range** | Tower's attack range, circular area |
| **Fire Rate** | Tower's attack speed, attacks per second |
| **Splash** | Cannon tower exclusive, damages all enemies within range on hit |
| **Slow** | Ice tower exclusive, reduces enemy movement speed for several seconds |
| **Chain** | Lightning tower exclusive, bounces to nearby enemies after hit, up to 3 targets |

### Project-Specific Naming Conventions

| Naming | Description |
|--------|-------------|
| **`_` prefix methods** | Indicates private methods, e.g., `_buildMesh()`, `_findTarget()` |
| **`$` prefix variables** | Indicates jQuery or Vue special variables, e.g., `this.$mount()` |
| **`on` prefix methods** | Indicates event handler functions, e.g., `onGoldChange()` |
| **`get` prefix methods** | Indicates computed properties, e.g., `getDamagePercent()` |

### Abbreviations

| Abbreviation | Full Meaning | Description |
|-------------|-------------|-------------|
| **HP** | Health Points | Health value |
| **HUD** | Heads-Up Display | In-game real-time information panel |
| **LMB** | Left Mouse Button | Left mouse button |
| **RMB** | Right Mouse Button | Right mouse button |
| **FOV** | Field of View | Field of view angle, camera parameter |
| **FPS** | Frames Per Second | Frame rate |
| **UV** | Texture Coordinates | Texture coordinates |

---

## Notes

### Key Logic Requiring Manual Review

1. **Three.js Class Name Identification**
   - Some Three.js classes may be incorrectly identified (confidence < 1.0)
   - Need verification through context and parameters
   - Pay special attention to: `d.Gu$` (CylinderGeometry) vs `d.Ho_` (CylinderGeometry variant)

2. **Webpack Module ID Mapping**
   - The following modules are referenced but not defined (may be tree-shaken):
     - Modules 4423, 4114, 8111, 7588, 2489, 6573, 8100, 7936, 9573
   - If runtime module missing errors occur, manual inspection is needed

3. **Vue 2.x Features**
   - This project uses Vue 2.x, do not upgrade to Vue 3
   - Preserve `_self._c` render functions and `staticClass` attributes
   - Note Vue 2.x reactive system limitations (cannot detect object property additions)

4. **Game Balance**
   - Do not modify game values (damage, range, price, etc.) unless explicitly requested
   - All value configurations are in `GameConstants.js` and `WaveConfig.js`

5. **Source Map**
   - If `app.78906294.js.map` is accessible, use it for restoration first - can save 90% of the work

### Code Quality Warnings

- **Variable name obfuscation**: Original code uses single-letter variables (e, t, s, d, p), semantic names have been restored as much as possible, but some temporary variables may retain obfuscated names
- **Control flow preservation**: Code logic structure is kept as-is, no advanced optimizations like control flow flattening applied
- **Type safety**: Missing TypeScript type definitions, parameter types are documented through comments

### Decompilation Limitations

- **Strings not encrypted**: Strings are displayed in plaintext in the original code, no decryption needed
- **No anti-debugging**: No anti-debugging logic detected in the code
- **No code integrity checks**: Missing integrity protections like hash verification

---

## Appendix

### Related Documents

- **`docs/Instructions.md`**: JavaScript reverse engineering guide, detailed records of obfuscation characteristics and reverse engineering strategies
- **`docs/catalogue.md`**: Code functionality catalog, mapping between line number ranges and functional modules
- **`artifacts/dependency_graph.md`**: Module dependency graph, calling logic between top-level modules
- **`artifacts/symbols.json`**: Global symbol mapping table (obfuscated name -> semantic name)
- **`artifacts/chunk_blueprints.json`**: Each module's type, description, output path, confidence

### Technical Support

If you encounter issues, please refer to the following resources:
- [Webpack Documentation](https://webpack.js.org/)
- [Vue.js 2.x Guide](https://v2.vuejs.org/)
- [Three.js Documentation](https://threejs.org/docs/)

---

**Document Version**: v1.0
**Generated**: 2026-04-20
**Maintainer**: js-reverse-architect
**Original File**: webcrack.js (4,579 lines)
**Decompilation Toolchain**: js-reverse-architect + js-reverse-chunker + js-reverse-decompiler
