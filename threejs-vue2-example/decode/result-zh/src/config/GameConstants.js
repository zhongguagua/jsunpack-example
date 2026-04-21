/**
 * 游戏常量配置模块
 * 定义所有游戏核心常量，包括游戏状态、网格配置、相机参数、玩家属性、塔的类型和统计、敌人类型和统计、颜色配置和地图路径
 *
 * 逆向前原代码逻辑命名或类命名: `function (e, t, s) { ... }` (模块 6449)
 */

// ==================== 游戏状态常量 ====================
/**
 * 游戏状态枚举
 * @readonly
 * @enum {string}
 */
export const GAME_STATE = {
  /** 准备状态 */
  READY: "ready",
  /** 游戏进行中 */
  PLAYING: "playing",
  /** 游戏暂停 */
  PAUSED: "paused",
  /** 游戏结束 */
  GAMEOVER: "gameover",
  /** 游戏胜利 */
  VICTORY: "victory"
};

// ==================== 网格配置常量 ====================
/**
 * 游戏网格配置
 * @readonly
 */
export const GRID = {
  /** 网格列数 */
  COLS: 20,
  /** 网格行数 */
  ROWS: 14,
  /** 每个单元格的尺寸（世界坐标单位） */
  CELL_SIZE: 2,
  /** 路径宽度 */
  PATH_WIDTH: 1
};

// ==================== 相机配置常量 ====================
/**
 * 相机参数配置
 * @readonly
 */
export const CAMERA = {
  /** 相机初始位置 */
  INITIAL_POS: {
    /** X坐标 */
    x: 20,
    /** Y坐标（高度） */
    y: 22,
    /** Z坐标 */
    z: 38
  },
  /** 相机观察目标点 */
  LOOK_AT: {
    /** X坐标 */
    x: 20,
    /** Y坐标 */
    y: 0,
    /** Z坐标 */
    z: 12
  },
  /** 视场角（度） */
  FOV: 55,
  /** 近裁剪面距离 */
  NEAR: 0.1,
  /** 远裁剪面距离 */
  FAR: 200,
  /** 最小缩放距离 */
  MIN_DISTANCE: 20,
  /** 最大缩放距离 */
  MAX_DISTANCE: 80,
  /** 旋转速度（弧度/帧） */
  ROTATION_SPEED: 0.005,
  /** 缩放速度（单位/帧） */
  ZOOM_SPEED: 2
};

// ==================== 玩家属性常量 ====================
/**
 * 玩家初始属性配置
 * @readonly
 */
export const PLAYER = {
  /** 初始金币数量 */
  INITIAL_GOLD: 250,
  /** 初始生命值 */
  INITIAL_LIVES: 20,
  /** 最大生命值 */
  MAX_LIVES: 20
};

// ==================== 塔类型常量 ====================
/**
 * 塔的类型配置
 * @readonly
 */
export const TOWER = {
  /** 塔的类型枚举 */
  TYPES: {
    /** 箭塔 - 快速攻击，单体伤害 */
    ARROW: "arrow",
    /** 炮塔 - 范围伤害，攻速慢 */
    CANNON: "cannon",
    /** 冰塔 - 减速敌人 */
    ICE: "ice",
    /** 电塔 - 链式闪电攻击多个目标 */
    LIGHTNING: "lightning",
    /** 狙击塔 - 超远射程，高单体伤害 */
    SNIPER: "sniper"
  },
  /** 最大等级 */
  MAX_LEVEL: 3,
  /** 出售返还比例（60%） */
  SELL_RATIO: 0.6,
  /** 射程圆的分段数（用于绘制射程范围） */
  RANGE_CIRCLE_SEGMENTS: 32
};

// ==================== 塔属性统计常量 ====================
/**
 * 各类型塔的详细属性统计
 * @readonly
 */
export const TOWER_STATS = {
  /** 箭塔属性 */
  [TOWER.TYPES.ARROW]: {
    /** 塔的名称 */
    name: "箭塔",
    /** 塔的描述 */
    description: "快速攻击，单体伤害",
    /** 各等级建造费用 [等级1, 等级2, 等级3] */
    cost: [50, 80, 120],
    /** 各等级攻击力 */
    damage: [8, 15, 25],
    /** 各等级攻击范围 */
    range: [5, 6, 7],
    /** 各等级攻击间隔（秒） */
    fireRate: [0.4, 0.35, 0.3],
    /** 各等级塔身颜色（十进制RGB） */
    color: [3394662, 4513143, 5631624],
    /** 各等级自发光颜色 */
    emissive: [668440, 869408, 1135912],
    /** 投射物飞行速度 */
    projectileSpeed: 25
  },
  /** 炮塔属性 */
  [TOWER.TYPES.CANNON]: {
    name: "炮塔",
    description: "范围伤害，攻速慢",
    cost: [100, 150, 220],
    damage: [25, 45, 70],
    range: [5, 5.5, 6],
    fireRate: [1.5, 1.3, 1],
    color: [14513971, 15632452, 16750933],
    emissive: [3349002, 4465152, 5583616],
    projectileSpeed: 12,
    /** 范围伤害半径 [等级1, 等级2, 等级3] */
    splashRadius: [2, 2.5, 3]
  },
  /** 冰塔属性 */
  [TOWER.TYPES.ICE]: {
    name: "冰塔",
    description: "减速敌人",
    cost: [75, 120, 180],
    damage: [5, 8, 12],
    range: [5, 6, 7],
    fireRate: [0.8, 0.7, 0.6],
    color: [4504558, 5623039, 6741503],
    emissive: [664115, 865092, 1131605],
    projectileSpeed: 18,
    /** 减速比例 [等级1, 等级2, 等级3] (值为0.5表示减速到50%) */
    slowFactor: [0.5, 0.4, 0.3],
    /** 减速持续时间（秒） */
    slowDuration: [2, 2.5, 3]
  },
  /** 电塔属性 */
  [TOWER.TYPES.LIGHTNING]: {
    name: "电塔",
    description: "链式闪电攻击多个目标",
    cost: [125, 200, 300],
    damage: [15, 25, 40],
    range: [6, 6.5, 7],
    fireRate: [1.2, 1, 0.8],
    color: [13421619, 14540100, 15658581],
    emissive: [3355402, 4473869, 5592337],
    /** 链式跳跃目标数量 [等级1, 等级2, 等级3] */
    chainCount: [2, 3, 4],
    /** 链式伤害衰减比例（每个目标递减70%） */
    chainDamageFactor: 0.7
  },
  /** 狙击塔属性 */
  [TOWER.TYPES.SNIPER]: {
    name: "狙击塔",
    description: "超远射程，高单体伤害",
    cost: [150, 230, 350],
    damage: [50, 90, 150],
    range: [10, 12, 14],
    fireRate: [2.5, 2.2, 1.8],
    color: [11158698, 12277179, 13395660],
    emissive: [2230818, 3345715, 4460868],
    projectileSpeed: 50
  }
};

// ==================== 敌人类型常量 ====================
/**
 * 敌人的类型配置
 * @readonly
 */
export const ENEMY = {
  /** 敌人类型枚举 */
  TYPES: {
    /** 普通兵 - 基础敌人 */
    NORMAL: "normal",
    /** 快速兵 - 速度快但血量低 */
    FAST: "fast",
    /** 重装兵 - 血量高但速度慢 */
    TANK: "tank",
    /** 飞行兵 - 可以飞越障碍 */
    FLYING: "flying",
    /** BOSS - 超高血量和奖励 */
    BOSS: "boss"
  }
};

// ==================== 敌人属性统计常量 ====================
/**
 * 各类型敌人的详细属性统计
 * @readonly
 */
export const ENEMY_STATS = {
  /** 普通兵属性 */
  [ENEMY.TYPES.NORMAL]: {
    name: "普通兵",
    /** 基础生命值 */
    baseHp: 80,
    /** 移动速度（单位/秒） */
    speed: 3,
    /** 击杀奖励金币 */
    reward: 10,
    /** 敌人尺寸（半径） */
    size: 0.4,
    /** 敌人颜色（十进制RGB） */
    color: 13386820,
    /** 自发光颜色 */
    emissive: 4460817,
    /** 是否为飞行单位 */
    flying: false
  },
  /** 快速兵属性 */
  [ENEMY.TYPES.FAST]: {
    name: "快速兵",
    baseHp: 40,
    speed: 6,
    reward: 12,
    size: 0.3,
    color: 16755251,
    emissive: 4465152,
    flying: false
  },
  /** 重装兵属性 */
  [ENEMY.TYPES.TANK]: {
    name: "重装兵",
    baseHp: 250,
    speed: 1.8,
    reward: 25,
    size: 0.6,
    color: 10057540,
    emissive: 2232576,
    flying: false
  },
  /** 飞行兵属性 */
  [ENEMY.TYPES.FLYING]: {
    name: "飞行兵",
    baseHp: 60,
    speed: 4,
    reward: 15,
    size: 0.35,
    color: 4504541,
    emissive: 664115,
    flying: true,
    /** 飞行高度（距离地面） */
    flyHeight: 2
  },
  /** BOSS属性 */
  [ENEMY.TYPES.BOSS]: {
    name: "BOSS",
    baseHp: 1000,
    speed: 1.5,
    reward: 100,
    size: 0.9,
    color: 11149875,
    emissive: 4456465,
    flying: false
  }
};

// ==================== 颜色配置常量 ====================
/**
 * 游戏中使用的各种颜色配置
 * 所有颜色值均为十进制RGB格式（如 16777215 = 0xFFFFFF = 白色）
 * @readonly
 */
export const COLOR = {
  /** 地面颜色 */
  GROUND: 2771496,
  /** 深色地面 */
  GROUND_DARK: 1980956,
  /** 路径颜色 */
  PATH: 7035464,
  /** 路径边缘 */
  PATH_EDGE: 4864552,
  /** 路径中心 */
  PATH_CENTER: 8022613,
  /** 网格线颜色 */
  GRID_LINE: 3824178,
  /** 网格高亮颜色 */
  GRID_HIGHLIGHT: 8978312,
  /** 射程圈颜色 */
  RANGE_CIRCLE: 4521864,
  /** 无效放置位置的射程圈颜色 */
  RANGE_CIRCLE_INVALID: 16729156,
  /** 基地颜色 */
  BASE: 4491468,
  /** 基地自发光 */
  BASE_EMISSIVE: 1122884,
  /** 出生点颜色 */
  SPAWN: 13386820,
  /** 出生点自发光 */
  SPAWN_EMISSIVE: 4460817,
  /** 血条背景色 */
  HP_BAR_BG: 2236962,
  /** 血条前景色（当前生命值） */
  HP_BAR_FG: 3398997,
  /** 低血量警告色 */
  HP_BAR_LOW: 14496563,
  /** 血条边框色 */
  HP_BAR_BORDER: 1118481,
  /** 天空背景色 */
  SKY: 990766,
  /** 雾效颜色 */
  FOG: 990766,
  /** 环境光地面颜色 */
  AMBIENT_GROUND: 1122833,
  /** 环境光天空颜色 */
  AMBIENT_SKY: 659488,
  /** 环境贴图地面颜色 */
  ENV_GROUND: 1980965,
  /** 山丘颜色 */
  HILL_COLOR: 1717016,
  /** 远景山丘颜色 */
  HILL_COLOR_FAR: 1454102,
  /** 粒子效果颜色 */
  PARTICLE_COLOR: 6750122,
  /** 塔基座颜色 */
  TOWER_BASE: 5592400,
  /** 塔基座深色 */
  TOWER_BASE_DARK: 3815992,
  /** 深色金属 */
  METAL_DARK: 3355448,
  /** 浅色金属 */
  METAL_LIGHT: 8947856
};

// ==================== 地图路径配置常量 ====================
/**
 * 地图路径点配置
 * 敌人按照这些路径点顺序移动
 * 坐标为网格坐标，需要乘以 GRID.CELL_SIZE 转换为世界坐标
 * @readonly
 */
export const MAP_PATH = [
  { x: -1, z: 2 },
  { x: 5, z: 2 },
  { x: 5, z: 7 },
  { x: 14, z: 7 },
  { x: 14, z: 2 },
  { x: 19, z: 2 },
  { x: 19, z: 11 },
  { x: 10, z: 11 },
  { x: 10, z: 5 },
  { x: 3, z: 5 },
  { x: 3, z: 11 },
  { x: -1, z: 11 }
];
