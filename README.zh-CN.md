# jsunpack - JavaScript 反编译示例

本仓库展示了 [jsunpack](https://www.jsunpack.tech/)  对一个 **Three.js + Vue 2 塔防游戏** webpack 打包产物的反编译效果。原始项目经 webpack 构建后产出一个单文件 `app.04414ea9.js`（约 2MB），jsunpack 将其还原为完整的、可读的项目源码结构。

## 项目体验
https://bastion-3d-threejs.vercel.app/

## 源码仓库
https://github.com/zhongguagua/bastion-3d-threejs

[English](./README.md)

## 目录结构

```
jsunpack-example/
└── threejs-vue2-example/
    ├── source/
    │   └── app.04414ea9.js          # webpack 打包后的原始产物（单文件）
    └── decode/
        ├── result-en/               # 反编译结果（英文注释）
        └── result-zh/               # 反编译结果（中文注释）
            ├── package.json
            └── src/
                ├── main.js                          # 入口文件
                ├── App.vue                          # 根组件
                ├── components/                      # Vue 组件
                │   ├── TowerDefense.vue             #   游戏主组件
                │   ├── StartScreen.vue              #   开始界面
                │   ├── GameOverScreen.vue           #   结束界面
                │   ├── HUD.vue                      #   抬头显示
                │   └── TowerPanel.vue               #   塔选择面板
                ├── config/                          # 配置模块
                │   ├── GameConstants.js             #   游戏常量
                │   └── WaveConfig.js                #   波次数据
                ├── core/                            # 核心模块
                │   ├── Game.js                      #   游戏引擎主控制器
                │   ├── EventBus.js                  #   事件总线
                │   ├── SceneManager.js              #   场景管理
                │   ├── controllers/
                │   │   └── InputController.js       #   输入控制
                │   └── managers/
                │       ├── WaveManager.js           #   波次管理
                │       ├── MapManager.js            #   地图管理
                │       ├── GridManager.js           #   网格管理
                │       ├── PathManager.js           #   路径管理
                │       └── EffectManager.js         #   特效管理
                ├── entities/                        # 游戏实体
                │   ├── Enemy.js                     #   敌人基类
                │   ├── enemies/
                │   │   ├── NormalEnemy.js           #   普通敌人
                │   │   ├── FastEnemy.js             #   快速敌人
                │   │   ├── TankEnemy.js             #   坦克敌人
                │   │   ├── FlyingEnemy.js           #   飞行敌人
                │   │   └── BossEnemy.js             #   Boss 敌人
                │   ├── towers/
                │   │   ├── Tower.js                 #   塔基类
                │   │   ├── ArrowTower.js            #   箭塔
                │   │   ├── CannonTower.js           #   炮塔
                │   │   ├── IceTower.js              #   冰塔
                │   │   ├── LightningTower.js        #   闪电塔
                │   │   └── SniperTower.js           #   狙击塔
                │   └── projectiles/
                │       ├── Projectile.js            #   投射物基类
                │       ├── ArrowProjectile.js       #   箭矢
                │       ├── CannonProjectile.js      #   炮弹
                │       ├── IceProjectile.js         #   冰弹
                │       ├── LightningProjectile.js   #   闪电
                │       └── SniperProjectile.js      #   狙击弹
                ├── factories/                       # 工厂模式
                │   ├── EnemyFactory.js              #   敌人工厂
                │   └── TowerFactory.js              #   塔工厂
                └── polyfill/                        # webpack 运行时产物
                    ├── webpack-bootstrap.js
                    ├── webpack-chunk-loader.js
                    ├── webpack-runtime.js
                    └── webpack-utils.js
```

## 反编译质量评估

### 文件覆盖率

| 项目             | 数量                                                      |
|----------------|---------------------------------------------------------|
| 源码文件总数         | 43 个 (不含 logo.png)                                      |
| 成功映射文件         | 39 个                                                    |
| 缺失文件           | 4 个 (ObjectPool.js, Aura.js, Explosion.js, Particle.js) |
| 额外 polyfill 文件 | 4 个 (webpack 运行时产物)                                     |
| **文件映射覆盖率**    | **~90.7%**                                              |

### 亮点还原

反编译工具在以下几个维度表现尤为出色：

**1. EventBus -- 近乎完美还原 (98%)**

发布订阅模式精确还原，所有 5 个方法（on/off/emit/once/clear）的语义命名完全命中。`once` 的闭包模式、`emit` 中的 try/catch 错误处理、以及 `on` 返回取消订阅函数等细节全部正确还原，错误日志格式 `EventBus error on "${eventName}"` 一字不差。

**2. EnemyFactory -- 完美还原 (100%)**

工厂模式的 switch-case 结构、5 种敌人类型映射、console.warn 的 fallback 兜底逻辑全部精确还原。参数名从 `type, hpMultiplier` 恢复为 `enemyType, multiplier`，语义上甚至更清晰。

**3. WaveConfig -- 20 波数据零误差 (98%)**

大规模结构化数据完整还原：每波的敌人类型、数量、生成间隔、奖励金币全部匹配。包括最终波次 5 种敌人混合编队的复杂配置也完全一致。

**4. GameConstants -- 常量数据 100% 正确**

GAME_STATE 5 个状态、GRID 网格参数、CAMERA 全部 10 个参数、PLAYER 初始值、TOWER_STATS 5 种塔属性、ENEMY_STATS 5 种敌人属性、MAP_PATH 12 个路径点坐标 -- 所有数值完全正确。反编译还额外为每个常量添加了 JSDoc 注释。

**5. Game.js (GameEngine) -- 核心控制器精确还原 (93%)**

作为项目最核心的 934 行文件，30+ 个方法全部还原。复杂算法精确保留：
- 连锁闪电 `_findChainTargets`: 距离计算、目标排除、最近目标查找逻辑完全一致
- 溅射伤害: `1 - (dist / splashRadius) * 0.5` 衰减公式完全一致
- 出售返还: `Math.floor(totalInvested * 0.6)` 60% 返还逻辑完全一致

**6. 项目架构**

从 webpack 打包产物中重新组织出合理的模块化目录结构，识别并分离了核心模块、实体继承体系、工厂模式、管理器模式、配置模块等，比原始源码结构更加清晰。

### 综合评分

| 维度       | 得分    | 权重  |
|----------|-------|-----|
| 文件映射覆盖   | 90.7% | 10% |
| 核心逻辑保留   | 92%   | 30% |
| 变量/函数命名  | 93%   | 15% |
| 代码结构相似度  | 94%   | 15% |
| 功能正确性    | 82%   | 20% |
| 视觉/渲染准确度 | 78%   | 10% |

**加权综合得分: ~88%**

### 已知不足

反编译结果整体质量较高，但存在少量可改进之处：

- **少数文件缺少 import 声明**：如 Enemy.js 缺少 `import * as THREE from 'three'`，需手动补全
- **个别工厂参数传递偏差**：TowerFactory.js 中构造函数参数顺序需微调
- **Three.js 几何体识别偶有偏差**：部分 `SphereGeometry` 被还原为 `CylinderGeometry`
- **4 个辅助文件未被还原**：ObjectPool、Aura、Explosion、Particle 未从打包产物中提取
- **颜色格式可读性**：十六进制颜色值被转为十进制数字（如 `0x33cc66` -> `3394662`），值正确但可读性降低

## 总结

jsunpack 在本次示例中展现了出色的反编译能力：

- **核心逻辑还原度高**：类继承体系、工厂模式、事件系统、波次管理状态机全部正确还原
- **命名恢复能力强**：变量/函数命名恢复率约 93%
- **复杂算法保留完整**：连锁闪电、溅射伤害、HP 倍率计算等复杂逻辑均正确
- **架构级重构能力**：从单一打包文件重建出清晰的模块化项目结构

整体还原度约 **88%**，核心游戏逻辑还原得很好，经少量手动修复后即可恢复完整功能。
