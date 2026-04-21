# 3D 塔防游戏 (Castle Defense) - 反编译项目

## 项目简介

这是一个基于 Webpack 打包的 **3D 塔防游戏**（Tower Defense），使用 **Vue.js 2.x** 构建 UI 界面，**Three.js** 负责 3D 渲染。玩家需要在 20x14 的网格地图上建造防御塔，抵御 20 波敌人的入侵。

### 核心功能

- **5 种防御塔类型**：箭塔（单体快速）、炮塔（范围溅射）、冰塔（减速效果）、闪电塔（连锁伤害）、狙击塔（远程高伤）
- **5 种敌人类型**：普通、快速、坦克、飞行、BOSS，每种具有不同的 HP、速度和奖励
- **波次系统**：20 个精心设计的波次，难度递增
- **塔的升级系统**：每座塔最高升级到 3 级，提升伤害、射程和攻速
- **3D 视觉效果**：动态地形、粒子特效、光影渲染
- **完整的游戏循环**：准备、游戏进行、暂停、胜利、失败状态管理

### 业务场景

本项目适用于学习 3D 游戏开发、Three.js 渲染技术、Vue.js 组件化架构以及 JavaScript 逆向工程技术。

---

## 反编译说明

### 可用性声明

本项目来自对 `webcrack.js` 的**完全反编译**，**仅适用于**：
- ✅ 阅读代码和理解游戏逻辑
- ✅ 学习 Three.js 和 Vue.js 的结合使用
- ✅ 研究逆向工程技术
- ❌ **不保证**能够直接构建和运行
- ❌ **不保证**依赖环境完整性
- ❌ 代码中可能存在反编译不完全或推断错误的部分

### 反编译统计

| 项目 | 数量 | 说明 |
|------|------|------|
| **还原文件总数** | **42 个** | 包含 .js 和 .vue 文件 |
| **目录层级** | **4 层** | src → entities/towers 等深层目录 |
| **识别模块数量** | **27 个** | 从 chunk_blueprints.json 统计 |
| **三方库数量** | **2 个核心库** | Vue 2.7.16、Three.js 0.160.0 |
| **核心符号映射** | **15+ 个** | 置信度 ≥ 0.7 的符号 |
| **原始代码行数** | **4,579 行** | webcrack.js 单文件 |
| **游戏常量** | **10+ 类** | GAME_STATE、TOWER、ENEMY 等 |

---

## 快速导读

### 📍 项目入口

**主入口文件**：`src/main.js`
- Vue 应用启动点，禁用生产提示，挂载到 `#app` DOM 元素

**根组件**：`src/App.vue`
- 最顶层容器组件，仅包含一个 `<TowerDefense>` 子组件

**游戏主容器**：`src/components/TowerDefense.vue`
- 整合游戏逻辑和 UI 的顶层组件
- 管理游戏状态（READY/PLAYING/PAUSED/GAMEOVER/VICTORY）
- 初始化 Game 实例并设置回调

### 🎯 推荐阅读路径

#### 第一阶段：理解核心架构（必读）

1. **`src/config/GameConstants.js`** - 游戏常量配置
   - **为什么先读**：包含所有游戏数值、状态枚举、塔和敌人属性，是整个游戏的"数据字典"

2. **`src/core/EventBus.js`** - 事件总线
   - **为什么先读**：解耦组件通信的核心机制，理解事件驱动架构

3. **`src/core/Game.js`** - 游戏主控制器
   - **为什么先读**：游戏状态机、生命周期管理、实体协调的"大脑"

#### 第二阶段：3D 渲染系统

4. **`src/core/SceneManager.js`** - 3D 场景管理器
   - 初始化 Scene、Camera、Renderer、Lights
   - 处理渲染循环和窗口调整

5. **`src/core/managers/MapManager.js`** - 地图管理器
   - 构建 3D 地形、路径可视化、网格系统
   - 处理塔的放置预览和范围指示

#### 第三阶段：游戏实体

6. **`src/entities/towers/Tower.js`** - 塔基类
   - 所有塔的父类，定义等级系统、目标查找、攻击逻辑

7. **`src/entities/Enemy.js`** - 敌人基类
   - 敌人的移动、HP 管理、血条显示、减速效果

8. **`src/entities/projectiles/Projectile.js`** - 投射物基类
   - 投射物的飞行、碰撞检测、资源清理

#### 第四阶段：UI 组件

9. **`src/components/HUD.vue`** - 抬头显示
   - 显示金币、生命值、波次、分数

10. **`src/components/TowerPanel.vue`** - 塔面板
    - 塔选择界面、塔升级/出售界面

### 🔑 关键逻辑入口

- **游戏启动**：`src/core/Game.js` 的 `start()` 方法
- **每帧更新**：`src/core/Game.js` 的 `_update()` 方法
- **塔的建造**：`src/core/Game.js` 的 `_placeTower()` 方法
- **敌人伤害处理**：`src/core/Game.js` 的 `_handleProjectileHit()` 方法

---

## 目录结构

```
result/
├─ src/
│  ├─ App.vue                          // Vue 根组件，应用入口容器
│  ├─ main.js                          // Vue 应用启动代码，挂载到 #app
│  │
│  ├─ config/                          // 配置文件目录
│  │  ├─ GameConstants.js              // 游戏核心常量（状态、网格、相机、玩家、塔、敌人、颜色、路径）
│  │  └─ WaveConfig.js                 // 20 个波次的敌人配置数据
│  │
│  ├─ core/                            // 核心系统目录
│  │  ├─ EventBus.js                   // 事件总线，实现发布订阅模式
│  │  ├─ Game.js                       // 游戏主控制器，状态机、生命周期、实体管理
│  │  ├─ SceneManager.js               // 3D 场景管理器，初始化 Three.js 场景/相机/渲染器
│  │  │
│  │  ├─ controllers/
│  │  │  └─ InputController.js         // 用户输入控制器，处理鼠标交互和射线投射
│  │  │
│  │  └─ managers/                     // 管理器目录
│  │     ├─ EffectManager.js           // 特效管理器，粒子爆炸、闪电链、击中效果
│  │     ├─ GridManager.js             // 网格数据管理，塔的放置/移除逻辑
│  │     ├─ MapManager.js              // 地图管理器，3D 地形构建、路径可视化、高亮显示
│  │     ├─ PathManager.js             // 路径管理器，敌人移动路径的插值计算
│  │     └─ WaveManager.js             // 波次管理器，波次生命周期、敌人生成队列
│  │
│  ├─ entities/                        // 游戏实体目录
│  │  ├─ Enemy.js                      // 敌人基类，HP、移动、血条、减速效果
│  │  │
│  │  ├─ enemies/                      // 敌人类型实现
│  │  │  ├─ NormalEnemy.js             // 普通敌人，立方体造型，中等属性
│  │  │  ├─ FastEnemy.js               // 快速敌人，圆锥体造型，高速度低 HP
│  │  │  ├─ TankEnemy.js               // 坦克敌人，大型立方体，高 HP 低速度
│  │  │  ├─ FlyingEnemy.js             // 飞行敌人，圆柱体+翅膀，空中移动
│  │  │  └─ BossEnemy.js               // BOSS 敌人，超大型立方体+光环，超高 HP
│  │  │
│  │  ├─ towers/                       // 塔类型实现
│  │  │  ├─ Tower.js                   // 塔基类，等级系统、目标查找、攻击逻辑
│  │  │  ├─ ArrowTower.js              // 箭塔，八边形底座+四根装饰柱，单体快速攻击
│  │  │  ├─ CannonTower.js             // 炮塔，可旋转炮塔，范围溅射伤害
│  │  │  ├─ IceTower.js                // 冰塔，水晶+旋转冰碎片，减速效果
│  │  │  ├─ LightningTower.js          // 闪电塔，旋转线圈+光球，连锁伤害
│  │  │  └─ SniperTower.js             // 狙击塔，长炮管+瞄准镜，远程高伤
│  │  │
│  │  └─ projectiles/                  // 投射物类型实现
│  │     ├─ Projectile.js              // 投射物基类，飞行、碰撞、资源清理
│  │     ├─ ArrowProjectile.js         // 箭塔投射物，箭矢造型，朝向目标
│  │     ├─ CannonProjectile.js        // 炮塔投射物，深灰色圆柱体，溅射伤害
│  │     ├─ IceProjectile.js           // 冰塔投射物，蓝色圆锥体，自转动画
│  │     ├─ LightningProjectile.js     // 闪电塔投射物，透明材质，立即命中
│  │     └─ SniperProjectile.js        // 狙击塔投射物，长条形圆柱体，高速度
│  │
│  ├─ factories/                       // 工厂类目录
│  │  ├─ TowerFactory.js               // 塔工厂，根据类型创建塔实例
│  │  └─ EnemyFactory.js               // 敌人工厂，根据类型创建敌人实例
│  │
│  ├─ components/                      // Vue 组件目录
│  │  ├─ TowerDefense.vue              // 游戏主容器组件，状态管理、事件协调
│  │  ├─ HUD.vue                       // 抬头显示组件，金币、生命、波次、分数
│  │  ├─ TowerPanel.vue                // 塔面板组件，塔选择、升级、出售界面
│  │  ├─ StartScreen.vue               // 开始界面组件，标题、游戏说明、塔预览
│  │  └─ GameOverScreen.vue            // 游戏结束界面，胜利/失败、分数、波次
│  │
│  └─ polyfill/                        // Webpack 运行时目录
│     ├─ webpack-runtime.js            // Webpack 模块加载器（require 函数）
│     ├─ webpack-chunk-loader.js       // Webpack 异步 Chunk 加载器
│     ├─ webpack-utils.js              // Webpack 工具函数集（s.r、s.d、s.o 等）
│     └─ webpack-bootstrap.js          // Webpack 应用启动入口
│
└─ package.json                        // 项目配置，识别到的三方依赖
```

---

## 项目详细说明

### 技术栈与架构

#### 核心框架

| 技术 | 版本 | 用途 |
|------|------|------|
| **Vue.js** | 2.7.16 | UI 框架，组件化界面开发 |
| **Three.js** | 0.160.0 | 3D 渲染引擎，WebGL 渲染 |
| **Webpack** | 5.90.0 | 模块打包器 |

#### 架构模式

本项目采用 **分层架构** + **事件驱动** 模式：

```
┌─────────────────────────────────────┐
│   Presentation Layer (UI)           │
│   Vue Components (HUD, TowerPanel)  │
└─────────────────────────────────────┘
                ↕ 事件通知
┌─────────────────────────────────────┐
│   Application Layer (Game Logic)    │
│   Game.js + EventBus (事件总线)      │
└─────────────────────────────────────┘
                ↕ 调用
┌─────────────────────────────────────┐
│   Domain Layer (Game Entities)      │
│   Tower / Enemy / Projectile        │
└─────────────────────────────────────┘
                ↕ 依赖
┌─────────────────────────────────────┐
│   Infrastructure Layer (3D Engine)  │
│   SceneManager / MapManager         │
│   Three.js (Scene, Camera, Renderer)│
└─────────────────────────────────────┘
```

#### 数据流转

1. **用户输入** → InputController (鼠标/键盘事件)
2. **事件总线** → EventBus.emit() → 监听器响应
3. **游戏逻辑** → Game._update() → 实体更新
4. **3D 渲染** → SceneManager.render() → Three.js 渲染循环
5. **UI 更新** → Vue 响应式数据 → 组件重新渲染

---

### 模块说明

#### 配置模块

**`src/config/GameConstants.js`**
- **职责**：定义游戏所有常量配置
- **关键导出**：
  - `GAME_STATE`：游戏状态枚举（READY/PLAYING/PAUSED/GAMEOVER/VICTORY）
  - `GRID`：网格配置（20 列 × 14 行，单元格大小 2）
  - `CAMERA`：相机参数（FOV 55，初始位置、缩放限制）
  - `PLAYER`：玩家初始资源（250 金币，20 生命值）
  - `TOWER` / `TOWER_STATS`：5 种塔的类型和属性（伤害、射程、攻速、造价）
  - `ENEMY` / `ENEMY_STATS`：5 种敌人的类型和属性（HP、速度、奖励）
  - `COLOR`：颜色常量（天空、地面、路径、UI）
  - `MAP_PATH`：敌人行进路径坐标点（28 个关键点）

**`src/config/WaveConfig.js`**
- **职责**：定义 20 个波次的敌人配置
- **数据结构**：每波包含敌人类型数组、数量、生成间隔、奖励金币

#### 核心系统

**`src/core/EventBus.js`**
- **职责**：实现发布订阅模式，解耦组件通信
- **关键方法**：
  - `on(event, callback)`：订阅事件
  - `emit(event, ...args)`：触发事件
  - `off(event, callback)`：取消订阅
  - `clear()`：清空所有事件
- **使用场景**：Game 类通知 UI 更新金币、生命、波次

**`src/core/Game.js`**
- **职责**：游戏主控制器，状态机、生命周期、实体管理
- **关键方法**：
  - `start()`：开始游戏，初始化波次管理器
  - `pause()` / `resume()`：暂停/继续游戏
  - `_update(deltaTime)`：每帧更新，协调所有实体
  - `_placeTower(gridX, gridY, towerType)`：放置塔
  - `upgradeTower()` / `sellTower()`：升级/出售塔
  - `_handleProjectileHit(projectile, enemy)`：处理投射物命中（溅射、减速、连锁）
  - `_gameOver()` / `_victory()`：游戏结束/胜利判定
- **依赖关系**：SceneManager、MapManager、WaveManager、EffectManager、TowerFactory、EnemyFactory

**`src/core/SceneManager.js`**
- **职责**：3D 场景管理器，初始化 Three.js 环境
- **关键方法**：
  - `_initScene()`：创建 Scene，设置背景色和雾效
  - `_initCamera()`：创建 PerspectiveCamera，FOV 55
  - `_initRenderer()`：创建 WebGLRenderer，开启阴影和抗锯齿
  - `_initLights()`：添加 HemisphereLight（半球光）和 DirectionalLight（平行光，带阴影）
  - `render()`：渲染循环，调用 renderer.render()
  - `handleResize()`：窗口大小调整
- **依赖关系**：Three.js (d)、GameConstants (h)

**`src/core/managers/MapManager.js`**
- **职责**：地图 3D 视觉构建，地形、路径、网格、高亮、范围指示器
- **关键方法**：
  - `_buildTerrain()`：创建地面（棋盘格纹理）
  - `_buildPath()`：构建敌人路径 3D 可视化
  - `_buildGridOverlay()`：创建网格覆盖层
  - `_buildMarkers()`：创建起点和终点标记
  - `highlightCell(gridX, gridY)`：高亮选中的网格
  - `showPlacementRange(towerType)` / `showTowerRange(tower)`：显示建造/攻击范围圆圈
  - `canBuild(gridX, gridY)`：检查是否可以建造
  - `placeTower(gridX, gridY, tower)` / `removeTower(gridX, gridY)`：放置/移除塔
- **依赖关系**：GridManager (m)、PathManager (w)、Three.js 几何和材质类

**`src/core/managers/WaveManager.js`**
- **职责**：波次生命周期管理，敌人生成队列
- **关键方法**：
  - `_prepareQueue(waveIndex)`：准备波次的敌人生成队列
  - `startNextWave()`：开始下一波
  - `update(deltaTime)`：更新生成计时器
  - `reset()`：重置到第一波
- **状态机**：waiting → spawning → active → complete
- **依赖关系**：WaveConfig (y)、EnemyFactory、Game 类的 gold 和 enemies

**`src/core/managers/EffectManager.js`**
- **职责**：视觉特效管理，粒子爆炸、闪电链、击中效果
- **关键方法**：
  - `createExplosion(position, color)`：创建彩色粒子爆炸特效
  - `createHitEffect(position, weaponType)`：创建武器击中特效
  - `createDeathEffect(position, enemyType)`：创建敌人死亡特效（粒子 + 闪光球）
  - `createLightningBolt(start, end)`：创建闪电链特效（折线 + 外发光）
  - `update(deltaTime)`：更新所有特效动画（粒子运动、透明度衰减、缩放）
  - `clear()`：清空所有特效
- **依赖关系**：Three.js Points、BufferGeometry、TorusGeometry

#### 游戏实体

**`src/entities/towers/Tower.js`**
- **职责**：塔基类，等级系统、属性应用、目标查找、攻击逻辑
- **关键方法**：
  - `constructor(gridX, gridY, towerType, scene)`：构造函数，初始化等级和属性
  - `_applyStats()`：根据等级应用伤害、射程、攻速
  - `_buildMesh()`：创建 3D 模型（子类重写）
  - `_findTarget()`：查找射程内的敌人（优先最早进入的）
  - `_lookAtTarget(target)`：瞄准目标（子类可重写，如炮塔独立旋转炮塔身）
  - `_fire()`：发射投射物（子类重写，创建不同的投射物）
  - `upgrade()`：升级到下一级（最高 3 级）
  - `getSplashRadius()` / `getSlowFactor()` / `getChainCount()`：获取特殊属性（炮塔/冰塔/闪电塔）
  - `destroy()`：清理 3D 资源
- **等级系统**：每级提升 15% 伤害、10% 射程、12% 攻速
- **依赖关系**：GameConstants、Three.js

**`src/entities/Enemy.js`**
- **职责**：敌人基类，HP、移动、血条、减速效果
- **关键方法**：
  - `constructor(enemyType, scene)`：构造函数，从 ENEMY_STATS 读取属性
  - `_buildMesh()`：创建 3D 模型（子类重写）
  - `_buildHpBar()`：创建血条（CanvasTexture + Sprite）
  - `update(deltaTime)`：每帧更新，沿路径移动、更新血条
  - `takeDamage(damage)`：承受伤害，HP ≤ 0 时触发 EventBus.emit('enemy-killed')
  - `applySlow(factor, duration)`：施加减速效果，恢复后还原速度
  - `destroy()`：清理 3D 资源
- **移动逻辑**：根据 MAP_PATH 插值计算位置，支持飞行高度
- **依赖关系**：PathManager、GameConstants、Three.js

**`src/entities/projectiles/Projectile.js`**
- **职责**：投射物基类，飞行、碰撞检测、资源清理
- **关键方法**：
  - `constructor(scene, position, target, damage, speed, type, tower)`：构造函数
  - `_buildMesh()`：创建 3D 模型（子类重写，如箭矢造型、圆柱体造型）
  - `update(deltaTime)`：每帧更新，向目标移动，检测碰撞（距离 < 0.5）
  - `destroy()`：从 Scene 移除 Mesh，释放 Geometry 和 Material
- **碰撞检测**：使用 `position.distanceTo(target.position)` 判断
- **依赖关系**：Three.js CylinderGeometry、MeshStandardMaterial

#### UI 组件

**`src/components/TowerDefense.vue`**
- **职责**：游戏主容器组件，状态管理、事件协调
- **data**：
  - `gameState`：游戏状态（READY/PLAYING/PAUSED/GAMEOVER/VICTORY）
  - `gold`、`lives`、`score`：玩家资源
  - `waveInfo`：波次信息（current、total、remaining）
  - `selectedTower`：选中的塔对象
- **methods**：
  - `initGame()`：初始化 Game 实例，设置回调函数（onStateChange、onGoldChange 等）
  - `startGame()`：调用 game.start()
  - `togglePause()`：切换暂停状态
  - `selectTowerType(type)`：选择塔类型
  - `upgradeTower()` / `sellTower()`：升级/出售选中的塔
  - `startNextWave()`：开始下一波
- **生命周期**：
  - `mounted()`：初始化游戏，监听键盘事件（ESC 暂停）
  - `beforeDestroy()`：销毁游戏实例，移除事件监听
- **依赖关系**：Game (j)、HUD、TowerPanel、StartScreen、GameOverScreen

**`src/components/HUD.vue`**
- **职责**：抬头显示，实时信息面板
- **props**：gold、lives、score、wave（包含 current、total、remaining）
- **事件**：
  - `@startWave`：点击"下一波"按钮
  - `@pause`：点击"暂停"按钮
- **UI 元素**：
  - 金币显示（★ 图标）
  - 生命值显示（♥ 图标）
  - 波次显示（当前波次/总波次 20）
  - 分数显示（千分位格式化）
  - 剩余敌人数量
  - 下一波按钮（仅在 waiting 或 complete 阶段显示）
  - 暂停按钮

**`src/components/TowerPanel.vue`**
- **职责**：塔面板，建造和升级管理界面
- **两种视图模式**：
  1. **塔选择视图**：显示 5 种塔的卡片（图标、名称、造价），根据金币禁用不可购买的塔
  2. **已选塔信息视图**：显示选中塔的名称、等级，伤害/射程/攻速属性条（百分比可视化），升级按钮（最高 3 级）、出售按钮（返还 60% 总价）
- **computed**：
  - `towerTypes`：5 种塔类型配置数组（从 TOWER_TYPES 生成）
  - `getDamagePercent()` / `getRangePercent()` / `getFireRatePercent()`：属性百分比（当前值/1 级值 * 100）
  - `getUpgradeCost()`：升级费用（塔造价 * 等级）
  - `getSellValue()`：出售价值（总造价 * 0.6）
- **事件**：
  - `@select-type`：选择塔类型
  - `@upgrade`：升级塔
  - `@sell`：出售塔

**`src/components/StartScreen.vue`**
- **职责**：开始界面，游戏启动画面
- **UI 元素**：
  - 动态背景效果（网格 + 扫描线）
  - 游戏标题组（"TOWER DEFENSE" 徽章 + "城堡守卫战" 主标题 + "CASTLE DEFENSE" 副标题）
  - 游戏说明（"建造防御塔，抵御敌人入侵！"）
  - 塔预览区域（显示 5 种塔的图标、名称、描述）
  - 操作说明（LMB 选择放置塔、RMB 取消放置、ESC 暂停游戏）
  - 开始按钮（带点击动画效果和发光特效）
- **事件**：`@start`：点击开始按钮

**`src/components/GameOverScreen.vue`**
- **职责**：游戏结束界面，结算画面
- **props**：score、wave、victory（布尔值）
- **UI 元素**：
  - 动态背景效果（网格 + 扫描线）
  - 标题（"胜利!" / "城堡沦陷"，根据 victory 状态切换样式）
  - 最终分数显示（千分位格式化）
  - 统计信息（通过波次/总波次 20）
  - 再来一局按钮（带发光特效，根据 victory 状态切换样式）
- **事件**：`@restart`：点击再来一局按钮

#### 工厂类

**`src/factories/TowerFactory.js`**
- **职责**：根据塔类型字符串创建对应的塔实例
- **方法**：`create(gridX, gridY, towerType, scene)`
- **支持的塔类型**：arrow（ArrowTower）、cannon（CannonTower）、ice（IceTower）、lightning（LightningTower）、sniper（SniperTower）

**`src/factories/EnemyFactory.js`**
- **职责**：根据敌人类型枚举创建对应的敌人实例
- **方法**：`create(enemyType, scene)`
- **支持的敌人类型**：normal（NormalEnemy）、fast（FastEnemy）、tank（TankEnemy）、flying（FlyingEnemy）、boss（BossEnemy）

---

### 核心数据流

#### 游戏启动流程

```
main.js (Vue 启动)
  ↓
App.vue (根组件挂载)
  ↓
TowerDefense.vue (mounted 钩子)
  ↓
Game.initGame() (初始化游戏)
  ↓
SceneManager._initScene/_initCamera/_initRenderer/_initLights (初始化 3D 环境)
  ↓
MapManager._buildTerrain/_buildPath/_buildGridOverlay (构建地图)
  ↓
WaveManager.reset() (重置到第一波)
  ↓
StartScreen.vue 显示 (等待玩家点击开始)
```

#### 塔防建造流程

```
用户点击网格
  ↓
InputController._handleLeftClick (鼠标左键事件)
  ↓
SceneManager._getIntersection (射线投射检测)
  ↓
SceneManager._worldToGrid (世界坐标 → 网格坐标)
  ↓
MapManager.canBuild(gridX, gridY) (检查是否可建造)
  ↓
Game._placeTower(gridX, gridY, towerType) (放置塔)
  ↓
TowerFactory.create() (创建塔实例)
  ↓
MapManager.placeTower(gridX, gridY, tower) (更新地图数据)
  ↓
Game.gold -= 塔造价 (扣除金币)
  ↓
EventBus.emit('gold-changed', newGold) (通知 UI 更新)
  ↓
TowerPanel.vue 金币显示更新 (响应式更新)
```

#### 投射物发射与命中流程

```
Tower.update() (每帧更新)
  ↓
Tower._findTarget() (查找射程内的敌人)
  ↓
Tower._fire() (发射投射物)
  ↓
创建 Projectile 实例 (箭塔/炮塔/冰塔/闪电塔/狙击塔)
  ↓
Projectile.update(deltaTime) (每帧更新位置)
  ↓
检测碰撞 (position.distanceTo(target.position) < 0.5)
  ↓
命中或过期
  ↓
Game._handleProjectileHit(projectile, enemy) (处理命中)
  ↓
判断投射物类型：
  ├─ 炮塔：溅射伤害 (getSplashRadius())
  ├─ 冰塔：减速效果 (enemy.applySlow())
  └─ 闪电塔：连锁伤害 (_findChainTargets())
  ↓
enemy.takeDamage(damage) (敌人承受伤害)
  ↓
EffectManager.createHitEffect() (创建击中特效)
  ↓
Projectile.destroy() (清理投射物资源)
  ↓
如果 enemy.hp ≤ 0：
  ├─ EffectManager.createDeathEffect() (创建死亡特效)
  ├─ Game.gold += enemy.reward (获得金币奖励)
  ├─ Game.score += enemy.bounty * waveIndex (获得分数)
  └─ EventBus.emit('enemy-killed') (触发敌人死亡事件)
```

#### 敌人移动与波次流程

```
玩家点击"下一波"按钮
  ↓
Game.startNextWave()
  ↓
WaveManager.startNextWave() (开始下一波)
  ↓
WaveManager._prepareQueue(waveIndex) (准备敌人生成队列)
  ↓
WaveManager.update(deltaTime) (更新生成计时器)
  ↓
达到生成间隔
  ↓
EnemyFactory.create(enemyType) (创建敌人实例)
  ↓
enemy.update(deltaTime) (每帧更新位置)
  ↓
根据 MAP_PATH 插值计算位置：
  ├─ PathManager.getPositionAtProgress(progress)
  ├─ progress += (speed * deltaTime) / pathTotalLength
  └─ 飞行敌人额外增加飞行高度
  ↓
如果 enemy.progress ≥ 1 (到达终点)：
  ├─ Game.lives -= 1 (扣除生命值)
  ├─ EventBus.emit('lives-changed', newLives)
  └─ enemy.destroy() (清理敌人)
  ↓
如果 Game.lives ≤ 0：
  ├─ Game._gameOver() (游戏失败)
  └─ GameOverScreen.vue 显示 (失败界面)
  ↓
如果所有敌人生成完毕且全部消灭：
  ├─ WaveManager.waveIndex++ (进入下一波)
  └─ 如果 waveIndex ≥ 20：
      ├─ Game._victory() (游戏胜利)
      └─ GameOverScreen.vue 显示 (胜利界面)
```

---

## 核心符号映射表

从 `artifacts/symbols.json` 提取的高置信度符号（confidence ≥ 0.7）：

| 混淆名 | 语义名 | 类型 | 所在文件 | 说明 |
|--------|--------|------|---------|------|
| `webpackChunkdemo` | webpackChunkDemo | constant | webcrack.js:4571 | Webpack chunk 加载器，用于模块动态加载 |
| `s` | webpackRuntime | namespace | webcrack.js:4429 | Webpack 运行时核心对象，包含模块加载、导出等工具函数 |
| `s.r` | exportMarker | function | webcrack.js:4525 | 标记模块为 ES6 模块 |
| `s.d` | exportDefiner | function | webcrack.js:4494 | 定义模块导出 |
| `s.m` | moduleRegistry | constant | webcrack.js:4555 | 模块注册表，存储所有已加载的模块 |
| `s.O` | chunkLoader | function | webcrack.js:4443 | 异步加载 webpack chunk |
| `d` | THREE | namespace | webcrack.js:514 | Three.js 核心库引用（混淆后名称为 d） |
| `d.Z58` | THREE.Scene | class | webcrack.js:531 | Three.js Scene 类 |
| `d.ubm` | THREE.PerspectiveCamera | class | webcrack.js:537 | Three.js 透视相机类 |
| `d.JeP` | THREE.WebGLRenderer | class | webcrack.js:542 | Three.js WebGL 渲染器类 |
| `d.eaF` | THREE.Mesh | class | webcrack.js:299 | Three.js Mesh 网格类 |
| `d.Gu$` | THREE.CylinderGeometry | class | webcrack.js:293 | Three.js 圆柱体几何类 |
| `d.V9B` | THREE.MeshStandardMaterial | class | webcrack.js:294 | Three.js 标准材质类 |
| `h` | GameConstants | constant | webcrack.js:472 | 游戏常量配置（从模块 6449 导入） |
| `l` / `c` | EventBus | class | webcrack.js:474, 509 | 事件总线类，用于组件间通信 |
| `p` | SceneManager | class | webcrack.js:515 | 3D 场景管理器，负责初始化 Scene、Camera、Renderer |

**Three.js 类名完整映射表**（来自 Instructions.md）：

| 混淆名称 | 原始名称 | 识别依据 |
|---------|---------|---------|
| `d.Z58` | `THREE.Scene` | 场景初始化上下文 |
| `d.ubm` | `THREE.PerspectiveCamera` | 相机参数 (FOV, aspect, near, far) |
| `d.JeP` | `THREE.WebGLRenderer` | 渲染器配置 |
| `d.eaF` | `THREE.Mesh` | 几何体 + 材质参数 |
| `d.Gu$` | `THREE.CylinderGeometry` | 圆柱体构造参数 (0.05, 4, 4) |
| `d.V9B` | `THREE.MeshStandardMaterial` | 材质配置 |
| `d.Q1f` | `THREE.Color` | 颜色构造 |
| `d.jUj` | `THREE.Fog` | 雾效构造 |
| `d.zD7` | `THREE.Clock` | 时钟对象 |
| `d.$p8` | `THREE.HemisphereLight` | 半球光 |
| `d.ZyN` | `THREE.DirectionalLight` | 平行光 |

---

## 模块依赖关系

### 模块分层依赖图

```
┌─────────────────────────────────────────────────────────┐
│   Presentation Layer (UI)                               │
│   ┌─────────────────────────────────────────────────┐   │
│   │ Vue Components (src/components/)                │   │
│   │ - TowerDefense.vue (主容器)                     │   │
│   │   ├─ HUD.vue (抬头显示)                         │   │
│   │   ├─ TowerPanel.vue (塔面板)                    │   │
│   │   ├─ StartScreen.vue (开始界面)                 │   │
│   │   └─ GameOverScreen.vue (结算界面)              │   │
│   └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
                        ↕ 事件通知
┌─────────────────────────────────────────────────────────┐
│   Application Layer (Game Logic)                        │
│   ┌─────────────────────────────────────────────────┐   │
│   │ src/core/                                       │   │
│   │ - Game.js (游戏主控制器)                        │   │
│   │   ├─ EventBus.js (事件总线)                     │   │
│   │   └─ managers/                                  │   │
│   │       ├─ WaveManager.js (波次管理)              │   │
│   │       └─ EffectManager.js (特效管理)            │   │
│   └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
                        ↕ 调用
┌─────────────────────────────────────────────────────────┐
│   Domain Layer (Game Entities)                          │
│   ┌─────────────────────────────────────────────────┐   │
│   │ src/entities/                                   │   │
│   │ - towers/                                       │   │
│   │   ├─ Tower.js (塔基类)                          │   │
│   │   ├─ ArrowTower.js (箭塔)                       │   │
│   │   ├─ CannonTower.js (炮塔)                      │   │
│   │   ├─ IceTower.js (冰塔)                         │   │
│   │   ├─ LightningTower.js (闪电塔)                 │   │
│   │   └─ SniperTower.js (狙击塔)                    │   │
│   │ - enemies/                                      │   │
│   │   ├─ NormalEnemy.js (普通敌人)                  │   │
│   │   ├─ FastEnemy.js (快速敌人)                    │   │
│   │   ├─ TankEnemy.js (坦克敌人)                    │   │
│   │   ├─ FlyingEnemy.js (飞行敌人)                  │   │
│   │   └─ BossEnemy.js (BOSS 敌人)                   │   │
│   │ - projectiles/                                  │   │
│   │   ├─ Projectile.js (投射物基类)                 │   │
│   │   ├─ ArrowProjectile.js (箭塔投射物)            │   │
│   │   ├─ CannonProjectile.js (炮塔投射物)           │   │
│   │   ├─ IceProjectile.js (冰塔投射物)              │   │
│   │   ├─ LightningProjectile.js (闪电塔投射物)       │   │
│   │   └─ SniperProjectile.js (狙击塔投射物)          │   │
│   │ - Enemy.js (敌人基类)                           │   │
│   └─────────────────────────────────────────────────┘   │
│   ┌─────────────────────────────────────────────────┐   │
│   │ src/factories/                                  │   │
│   │ - TowerFactory.js (塔工厂)                      │   │
│   │ - EnemyFactory.js (敌人工厂)                    │   │
│   └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
                        ↕ 依赖
┌─────────────────────────────────────────────────────────┐
│   Infrastructure Layer (3D Engine)                      │
│   ┌─────────────────────────────────────────────────┐   │
│   │ src/core/                                       │   │
│   │ - SceneManager.js (场景管理器)                  │   │
│   │   ├─ controllers/                               │   │
│   │   │   └─ InputController.js (输入控制器)        │   │
│   │   └─ managers/                                  │   │
│   │       ├─ MapManager.js (地图管理器)             │   │
│   │       ├─ GridManager.js (网格管理器)            │   │
│   │       └─ PathManager.js (路径管理器)            │   │
│   └─────────────────────────────────────────────────┘   │
│   ┌─────────────────────────────────────────────────┐   │
│   │ Three.js (模块 9318)                            │   │
│   │ - Scene, Camera, Renderer, Lights               │   │
│   │ - Geometry, Material, Mesh                      │   │
│   └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
                        ↕ 读取
┌─────────────────────────────────────────────────────────┐
│   Configuration Layer (配置)                            │
│   ┌─────────────────────────────────────────────────┐   │
│   │ src/config/                                     │   │
│   │ - GameConstants.js (游戏常量)                   │   │
│   │ - WaveConfig.js (波次配置)                      │   │
│   └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

### 模块依赖表

| 模块 | 依赖的上游模块 | 被哪些下游模块依赖 |
|------|---------------|-------------------|
| **GameConstants.js** | 无 | 所有模块（配置数据源） |
| **WaveConfig.js** | GameConstants | WaveManager |
| **EventBus.js** | 无 | Game、UI 组件 |
| **SceneManager.js** | GameConstants、Three.js | Game、MapManager |
| **InputController.js** | GameConstants、Three.js | Game |
| **MapManager.js** | GridManager、PathManager、GameConstants、Three.js | Game |
| **GridManager.js** | GameConstants、Three.js | MapManager |
| **PathManager.js** | GameConstants、Three.js | MapManager、Enemy |
| **WaveManager.js** | WaveConfig、EnemyFactory、Game | Game |
| **EffectManager.js** | Three.js | Game |
| **Tower.js (基类)** | GameConstants、Three.js | 所有塔子类 |
| **ArrowTower.js** | Tower.js、ArrowProjectile、GameConstants、Three.js | TowerFactory |
| **CannonTower.js** | Tower.js、CannonProjectile、GameConstants、Three.js | TowerFactory |
| **IceTower.js** | Tower.js、IceProjectile、GameConstants、Three.js | TowerFactory |
| **LightningTower.js** | Tower.js、LightningProjectile、GameConstants、Three.js | TowerFactory |
| **SniperTower.js** | Tower.js、SniperProjectile、GameConstants、Three.js | TowerFactory |
| **Projectile.js (基类)** | Three.js | 所有投射物子类、Tower |
| **ArrowProjectile.js** | Projectile、Three.js | ArrowTower |
| **CannonProjectile.js** | Projectile、Three.js | CannonTower |
| **IceProjectile.js** | Projectile、Three.js | IceTower |
| **LightningProjectile.js** | Projectile、Three.js | LightningTower |
| **SniperProjectile.js** | Projectile、Three.js | SniperTower |
| **Enemy.js (基类)** | PathManager、GameConstants、Three.js | 所有敌人子类、Game |
| **NormalEnemy.js** | Enemy、GameConstants、Three.js | EnemyFactory |
| **FastEnemy.js** | Enemy、GameConstants、Three.js | EnemyFactory |
| **TankEnemy.js** | Enemy、GameConstants、Three.js | EnemyFactory |
| **FlyingEnemy.js** | Enemy、GameConstants、Three.js | EnemyFactory |
| **BossEnemy.js** | Enemy、GameConstants、Three.js | EnemyFactory |
| **TowerFactory.js** | 所有塔类、GameConstants | Game |
| **EnemyFactory.js** | 所有敌人类、GameConstants | WaveManager、Game |
| **Game.js** | 所有核心模块、所有工厂、GameConstants | TowerDefense.vue |
| **TowerDefense.vue** | Game、所有 UI 组件、GameConstants | App.vue |
| **HUD.vue** | 无（纯展示组件） | TowerDefense.vue |
| **TowerPanel.vue** | GameConstants | TowerDefense.vue |
| **StartScreen.vue** | 无（纯展示组件） | TowerDefense.vue |
| **GameOverScreen.vue** | 无（纯展示组件） | TowerDefense.vue |
| **App.vue** | TowerDefense.vue | main.js |
| **main.js** | Vue、App.vue | Webpack 入口 |

---

## 三方依赖说明

从 `package.json` 和 `chunk_blueprints.json` 识别到的第三方库：

| 库名 | 版本 | 用途说明 |
|------|------|---------|
| **vue** | ^2.7.16 | 前端 UI 框架，用于构建组件化界面，使用 Vue 2.x 的渲染函数和响应式系统 |
| **three** | ^0.160.0 | 3D 渲染引擎，用于 WebGL 渲染，提供 Scene、Camera、Renderer、Geometry、Material 等 3D API |

### 开发依赖（devDependencies）

| 库名 | 版本 | 用途说明 |
|------|------|---------|
| **webpack** | ^5.90.0 | 模块打包器，将源码打包成浏览器可执行的文件 |
| **webpack-cli** | ^5.1.4 | Webpack 命令行工具 |
| **webpack-dev-server** | ^5.0.2 | 开发服务器，支持热重载 |
| **babel-loader** | ^9.1.3 | Babel 加载器，将 ES6+ 转换为 ES5 |
| **vue-loader** | ^15.11.1 | Vue 单文件组件加载器 |
| **vue-template-compiler** | ^2.7.16 | Vue 模板编译器，将 .vue 模板编译为渲染函数 |
| **css-loader** | ^6.10.0 | CSS 加载器 |
| **eslint** | ^8.57.0 | JavaScript 代码检查工具 |
| **eslint-plugin-vue** | ^9.22.0 | Vue 文件的 ESLint 插件 |

### 构建工具

- **@babel/core**、**@babel/preset-env**：Babel 核心，用于 JavaScript 语法转换
- **html-webpack-plugin**：生成 HTML 文件并自动注入打包后的 JS

---

## 术语与关键概念说明

### 业务领域术语

| 术语 | 说明 |
|------|------|
| **塔防 (Tower Defense)** | 游戏类型，玩家通过建造防御塔来抵御敌人入侵的策略游戏 |
| **波次 (Wave)** | 游戏分波次进行，每波包含一组敌人，难度递增 |
| **网格 (Grid)** | 20×14 的棋盘格，玩家在网格上建造塔 |
| **路径 (Path)** | 敌人行进的固定路线，玩家无法在路径上建造塔 |
| **金币 (Gold)** | 玩家资源，用于建造塔和升级塔，通过击杀敌人获得 |
| **生命值 (Lives)** | 玩家生命值，敌人到达终点时扣除，归零则游戏失败 |
| **分数 (Score)** | 玩家得分，击杀敌人获得，分数 = 敌人奖励 × 波次 |
| **射程 (Range)** | 塔的攻击范围，圆形区域 |
| **攻速 (Fire Rate)** | 塔的攻击速度，每秒攻击次数 |
| **溅射 (Splash)** | 炮塔特有，命中时对范围内的所有敌人造成伤害 |
| **减速 (Slow)** | 冰塔特有，降低敌人移动速度，持续数秒 |
| **连锁 (Chain)** | 闪电塔特有，命中后弹射到附近敌人，最多 3 个目标 |

### 项目特有命名约定

| 命名 | 说明 |
|------|------|
| **`_` 前缀方法** | 表示私有方法，如 `_buildMesh()`、`_findTarget()` |
| **`$` 前缀变量** | 表示 jQuery 或 Vue 特殊变量，如 `this.$mount()` |
| **`on` 前缀方法** | 表示事件处理函数，如 `onGoldChange()` |
| **`get` 前缀方法** | 表示计算属性，如 `getDamagePercent()` |

### 缩写词完整含义

| 缩写 | 完整含义 | 说明 |
|------|---------|------|
| **HP** | Health Points | 生命值 |
| **HUD** | Heads-Up Display | 抬头显示，游戏中的实时信息面板 |
| **LMB** | Left Mouse Button | 鼠标左键 |
| **RMB** | Right Mouse Button | 鼠标右键 |
| **FOV** | Field of View | 视野角度，相机参数 |
| **FPS** | Frames Per Second | 帧率 |
| **UV** | Texture Coordinates | 纹理坐标 |

---

## 注意事项

### 需要人工复核的关键逻辑

1. **Three.js 类名识别**
   - 部分 Three.js 类可能识别错误（置信度 < 1.0）
   - 需要通过上下文和参数验证
   - 特别注意：`d.Gu$`（CylinderGeometry）和 `d.Ho_`（CylinderGeometry 变体）的区别

2. **Webpack 模块 ID 映射**
   - 以下模块在代码中被引用但未定义（可能被剪枝优化）：
     - 模块 4423、4114、8111、7588、2489、6573、8100、7936、9573
   - 如果运行时出现模块缺失错误，需要手动检查

3. **Vue 2.x 特性**
   - 本项目使用 Vue 2.x，不要升级到 Vue 3
   - 保留 `_self._c` 渲染函数和 `staticClass` 属性
   - 注意 Vue 2.x 的响应式系统限制（无法检测对象属性添加）

4. **游戏平衡性**
   - 不要修改游戏数值（伤害、射程、价格等），除非明确要求
   - 所有数值配置在 `GameConstants.js` 和 `WaveConfig.js` 中

5. **Source Map**
   - 如果可以访问 `app.78906294.js.map`，优先使用它进行还原，可以节省 90% 的工作量

### 代码质量警告

- **变量名混淆**：原始代码使用单字母变量（e, t, s, d, p），已尽可能还原语义名称，但部分临时变量仍可能保留混淆名
- **控制流保留**：代码逻辑结构保持原样，未进行控制流平坦化等高级优化
- **类型安全**：缺少 TypeScript 类型定义，需要通过注释说明参数类型

### 反编译局限性

- **字符串未加密**：原始代码中字符串明文显示，无需解密
- **无反调试措施**：代码中未检测到反调试逻辑
- **无代码完整性校验**：缺少 hash 校验等完整性保护

---

## 附录

### 相关文档

- **`docs/Instructions.md`**：JavaScript 逆向工程指南，详细记录混淆特征和逆向策略
- **`docs/catalogue.md`**：代码功能目录图，行号区间与功能模块的映射关系
- **`artifacts/dependency_graph.md`**：模块依赖关系图，顶层模块间的调用逻辑
- **`artifacts/symbols.json`**：全局符号映射表（混淆名 → 语义名）
- **`artifacts/chunk_blueprints.json`**：每个模块的类型、描述、输出路径、置信度

### 技术支持

如遇到问题，请参考以下资源：
- [Webpack 文档](https://webpack.js.org/)
- [Vue.js 2.x 指南](https://v2.vuejs.org/)
- [Three.js 文档](https://threejs.org/docs/)

---

**文档版本**：v1.0
**生成时间**：2026-04-20
**维护者**：js-reverse-architect
**原始文件**：webcrack.js (4,579 行)
**反编译工具链**：js-reverse-architect + js-reverse-chunker + js-reverse-decompiler
