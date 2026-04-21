/**
 * Game Constants Configuration Module
 * Defines all core game constants, including game state, grid configuration, camera parameters, player attributes, tower types and stats, enemy types and stats, color configuration, and map path
 *
 * Original code logic or class name before decompilation: `function (e, t, s) { ... }` (module 6449)
 */

// ==================== Game State Constants ====================
/**
 * Game state enum
 * @readonly
 * @enum {string}
 */
export const GAME_STATE = {
  /** Ready state */
  READY: "ready",
  /** Playing */
  PLAYING: "playing",
  /** Paused */
  PAUSED: "paused",
  /** Game Over */
  GAMEOVER: "gameover",
  /** Victory */
  VICTORY: "victory"
};

// ==================== Grid Configuration Constants ====================
/**
 * Game grid configuration
 * @readonly
 */
export const GRID = {
  /** Grid columns */
  COLS: 20,
  /** Grid rows */
  ROWS: 14,
  /** Cell size (world coordinate units) */
  CELL_SIZE: 2,
  /** Path width */
  PATH_WIDTH: 1
};

// ==================== Camera Configuration Constants ====================
/**
 * Camera parameters configuration
 * @readonly
 */
export const CAMERA = {
  /** Camera initial position */
  INITIAL_POS: {
    /** X coordinate */
    x: 20,
    /** Y coordinate (height) */
    y: 22,
    /** Z coordinate */
    z: 38
  },
  /** Camera look-at target */
  LOOK_AT: {
    /** X coordinate */
    x: 20,
    /** Y coordinate */
    y: 0,
    /** Z coordinate */
    z: 12
  },
  /** Field of view (degrees) */
  FOV: 55,
  /** Near clipping plane distance */
  NEAR: 0.1,
  /** Far clipping plane distance */
  FAR: 200,
  /** Min zoom distance */
  MIN_DISTANCE: 20,
  /** Max zoom distance */
  MAX_DISTANCE: 80,
  /** Rotation speed (radians/frame) */
  ROTATION_SPEED: 0.005,
  /** Zoom speed (units/frame) */
  ZOOM_SPEED: 2
};

// ==================== Player Attribute Constants ====================
/**
 * Player initial attributes configuration
 * @readonly
 */
export const PLAYER = {
  /** Initial gold amount */
  INITIAL_GOLD: 250,
  /** Initial lives */
  INITIAL_LIVES: 20,
  /** Max lives */
  MAX_LIVES: 20
};

// ==================== Tower Type Constants ====================
/**
 * Tower type configuration
 * @readonly
 */
export const TOWER = {
  /** Tower type enum */
  TYPES: {
    /** Arrow Tower - Fast attack, single target damage */
    ARROW: "arrow",
    /** Cannon Tower - Splash damage, slow fire rate */
    CANNON: "cannon",
    /** Ice Tower - Slows enemies */
    ICE: "ice",
    /** Lightning Tower - Chain lightning attacks multiple targets */
    LIGHTNING: "lightning",
    /** Sniper Tower - Ultra-long range, high single target damage */
    SNIPER: "sniper"
  },
  /** Max level */
  MAX_LEVEL: 3,
  /** Sell refund ratio (60%) */
  SELL_RATIO: 0.6,
  /** Range circle segments (for drawing range) */
  RANGE_CIRCLE_SEGMENTS: 32
};

// ==================== Tower Stats Constants ====================
/**
 * Detailed stats for each tower type
 * @readonly
 */
export const TOWER_STATS = {
  /** Arrow Tower stats */
  [TOWER.TYPES.ARROW]: {
    /** Tower name */
    name: "Arrow Tower",
    /** Tower description */
    description: "Fast attack, single target damage",
    /** Cost per level [Level 1, Level 2, Level 3] */
    cost: [50, 80, 120],
    /** Damage per level */
    damage: [8, 15, 25],
    /** Range per level */
    range: [5, 6, 7],
    /** Fire rate per level (seconds) */
    fireRate: [0.4, 0.35, 0.3],
    /** Tower body color per level (decimal RGB) */
    color: [3394662, 4513143, 5631624],
    /** Emissive color per level */
    emissive: [668440, 869408, 1135912],
    /** Projectile speed */
    projectileSpeed: 25
  },
  /** Cannon Tower stats */
  [TOWER.TYPES.CANNON]: {
    name: "Cannon Tower",
    description: "Splash damage, slow fire rate",
    cost: [100, 150, 220],
    damage: [25, 45, 70],
    range: [5, 5.5, 6],
    fireRate: [1.5, 1.3, 1],
    color: [14513971, 15632452, 16750933],
    emissive: [3349002, 4465152, 5583616],
    projectileSpeed: 12,
    /** Splash damage radius [Level 1, Level 2, Level 3] */
    splashRadius: [2, 2.5, 3]
  },
  /** Ice Tower stats */
  [TOWER.TYPES.ICE]: {
    name: "Ice Tower",
    description: "Slows enemies",
    cost: [75, 120, 180],
    damage: [5, 8, 12],
    range: [5, 6, 7],
    fireRate: [0.8, 0.7, 0.6],
    color: [4504558, 5623039, 6741503],
    emissive: [664115, 865092, 1131605],
    projectileSpeed: 18,
    /** Slow factor [Level 1, Level 2, Level 3] (value of 0.5 means slow to 50%) */
    slowFactor: [0.5, 0.4, 0.3],
    /** Slow duration (seconds) */
    slowDuration: [2, 2.5, 3]
  },
  /** Lightning Tower stats */
  [TOWER.TYPES.LIGHTNING]: {
    name: "Lightning Tower",
    description: "Chain lightning attacks multiple targets",
    cost: [125, 200, 300],
    damage: [15, 25, 40],
    range: [6, 6.5, 7],
    fireRate: [1.2, 1, 0.8],
    color: [13421619, 14540100, 15658581],
    emissive: [3355402, 4473869, 5592337],
    /** Chain jump target count [Level 1, Level 2, Level 3] */
    chainCount: [2, 3, 4],
    /** Chain damage decay factor (each target decreases by 70%) */
    chainDamageFactor: 0.7
  },
  /** Sniper Tower stats */
  [TOWER.TYPES.SNIPER]: {
    name: "Sniper Tower",
    description: "Ultra-long range, high single target damage",
    cost: [150, 230, 350],
    damage: [50, 90, 150],
    range: [10, 12, 14],
    fireRate: [2.5, 2.2, 1.8],
    color: [11158698, 12277179, 13395660],
    emissive: [2230818, 3345715, 4460868],
    projectileSpeed: 50
  }
};

// ==================== Enemy Type Constants ====================
/**
 * Enemy type configuration
 * @readonly
 */
export const ENEMY = {
  /** Enemy type enum */
  TYPES: {
    /** Normal - Basic enemy */
    NORMAL: "normal",
    /** Fast - High speed but low HP */
    FAST: "fast",
    /** Tank - High HP but slow speed */
    TANK: "tank",
    /** Flying - Can fly over obstacles */
    FLYING: "flying",
    /** BOSS - Ultra-high HP and reward */
    BOSS: "boss"
  }
};

// ==================== Enemy Stats Constants ====================
/**
 * Detailed stats for each enemy type
 * @readonly
 */
export const ENEMY_STATS = {
  /** Normal enemy stats */
  [ENEMY.TYPES.NORMAL]: {
    name: "Normal",
    /** Base HP */
    baseHp: 80,
    /** Movement speed (units/second) */
    speed: 3,
    /** Kill reward gold */
    reward: 10,
    /** Enemy size (radius) */
    size: 0.4,
    /** Enemy color (decimal RGB) */
    color: 13386820,
    /** Emissive color */
    emissive: 4460817,
    /** Is flying unit */
    flying: false
  },
  /** Fast enemy stats */
  [ENEMY.TYPES.FAST]: {
    name: "Fast",
    baseHp: 40,
    speed: 6,
    reward: 12,
    size: 0.3,
    color: 16755251,
    emissive: 4465152,
    flying: false
  },
  /** Tank enemy stats */
  [ENEMY.TYPES.TANK]: {
    name: "Tank",
    baseHp: 250,
    speed: 1.8,
    reward: 25,
    size: 0.6,
    color: 10057540,
    emissive: 2232576,
    flying: false
  },
  /** Flying enemy stats */
  [ENEMY.TYPES.FLYING]: {
    name: "Flying",
    baseHp: 60,
    speed: 4,
    reward: 15,
    size: 0.35,
    color: 4504541,
    emissive: 664115,
    flying: true,
    /** Flight height (above ground) */
    flyHeight: 2
  },
  /** BOSS stats */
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

// ==================== Color Configuration Constants ====================
/**
 * Various color configurations used in the game
 * All color values are in decimal RGB format (e.g. 16777215 = 0xFFFFFF = white)
 * @readonly
 */
export const COLOR = {
  /** Ground color */
  GROUND: 2771496,
  /** Dark ground */
  GROUND_DARK: 1980956,
  /** Path color */
  PATH: 7035464,
  /** Path edge */
  PATH_EDGE: 4864552,
  /** Path center */
  PATH_CENTER: 8022613,
  /** Grid line color */
  GRID_LINE: 3824178,
  /** Grid highlight color */
  GRID_HIGHLIGHT: 8978312,
  /** Range circle color */
  RANGE_CIRCLE: 4521864,
  /** Range circle color for invalid placement position */
  RANGE_CIRCLE_INVALID: 16729156,
  /** Base color */
  BASE: 4491468,
  /** Base emissive */
  BASE_EMISSIVE: 1122884,
  /** Spawn color */
  SPAWN: 13386820,
  /** Spawn emissive */
  SPAWN_EMISSIVE: 4460817,
  /** HP bar background */
  HP_BAR_BG: 2236962,
  /** HP bar foreground (current HP) */
  HP_BAR_FG: 3398997,
  /** Low HP warning color */
  HP_BAR_LOW: 14496563,
  /** HP bar border color */
  HP_BAR_BORDER: 1118481,
  /** Sky background color */
  SKY: 990766,
  /** Fog color */
  FOG: 990766,
  /** Ambient ground color */
  AMBIENT_GROUND: 1122833,
  /** Ambient sky color */
  AMBIENT_SKY: 659488,
  /** Environment map ground color */
  ENV_GROUND: 1980965,
  /** Hill color */
  HILL_COLOR: 1717016,
  /** Far hill color */
  HILL_COLOR_FAR: 1454102,
  /** Particle effect color */
  PARTICLE_COLOR: 6750122,
  /** Tower base color */
  TOWER_BASE: 5592400,
  /** Tower base dark */
  TOWER_BASE_DARK: 3815992,
  /** Dark metal */
  METAL_DARK: 3355448,
  /** Light metal */
  METAL_LIGHT: 8947856
};

// ==================== Map Path Configuration Constants ====================
/**
 * Map waypoint configuration
 * Enemies move along these waypoints in order
 * Coordinates are in grid space, multiply by GRID.CELL_SIZE to convert to world coordinates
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
