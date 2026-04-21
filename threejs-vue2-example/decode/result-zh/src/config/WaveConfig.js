/**
 * 波次配置数据模块
 * 定义游戏所有20个波次的敌人配置，包括敌人类型、数量、生成间隔和波次完成奖励
 * 支持 NORMAL、FAST、TANK、FLYING、BOSS 五种敌人类型的混合配置
 *
 * 逆向前原代码逻辑命名或类命名: `const y = [...]` (webcrack.js:1329-1565)
 */

import { ENEMY } from './GameConstants.js';

// 从 ENEMY_TYPES 中解构出五种敌人类型，便于配置中使用
const {
  /** 普通敌人 */
  NORMAL,
  /** 快速敌人 */
  FAST,
  /** 坦克敌人（高血量） */
  TANK,
  /** 飞行敌人 */
  FLYING,
  /** BOSS 敌人 */
  BOSS
} = ENEMY.TYPES;

/**
 * 波次配置数组
 * 定义游戏的所有波次，每个波次包含：
 * - enemies: 敌人生成配置数组，每个元素包含 type（敌人类型）、count（数量）、interval（生成间隔秒数）
 * - bonus: 波次完成奖励金币
 *
 * @type {Array<{enemies: Array<{type: string, count: number, interval: number}>, bonus: number}>}
 */
export const WAVES = [
  // ===== 波次 1-5: 新手阶段 =====
  {
    // 波次 1: 5个普通敌人，间隔1.5秒
    enemies: [
      { type: NORMAL, count: 5, interval: 1.5 }
    ],
    bonus: 15
  },
  {
    // 波次 2: 8个普通敌人，间隔1.2秒
    enemies: [
      { type: NORMAL, count: 8, interval: 1.2 }
    ],
    bonus: 20
  },
  {
    // 波次 3: 混合波次 - 6个普通 + 3个快速敌人
    enemies: [
      { type: NORMAL, count: 6, interval: 1.2 },
      { type: FAST, count: 3, interval: 0.8 }
    ],
    bonus: 20
  },
  {
    // 波次 4: 8个快速敌人，间隔0.6秒
    enemies: [
      { type: FAST, count: 8, interval: 0.6 }
    ],
    bonus: 25
  },
  {
    // 波次 5: 首次出现坦克 - 8个普通 + 2个坦克
    enemies: [
      { type: NORMAL, count: 8, interval: 1 },
      { type: TANK, count: 2, interval: 3 }
    ],
    bonus: 25
  },

  // ===== 波次 6-10: 进阶阶段 =====
  {
    // 波次 6: 快速 + 坦克混合
    enemies: [
      { type: FAST, count: 6, interval: 0.7 },
      { type: TANK, count: 3, interval: 2.5 }
    ],
    bonus: 30
  },
  {
    // 波次 7: 首次出现飞行敌人 - 10个普通 + 4个飞行
    enemies: [
      { type: NORMAL, count: 10, interval: 0.8 },
      { type: FLYING, count: 4, interval: 1 }
    ],
    bonus: 30
  },
  {
    // 波次 8: 快速 + 飞行混合
    enemies: [
      { type: FAST, count: 10, interval: 0.5 },
      { type: FLYING, count: 5, interval: 0.8 }
    ],
    bonus: 35
  },
  {
    // 波次 9: 坦克主力 + 普通辅助
    enemies: [
      { type: TANK, count: 5, interval: 2 },
      { type: NORMAL, count: 10, interval: 0.6 }
    ],
    bonus: 35
  },
  {
    // 波次 10: 首个BOSS战 - 普通 + 坦克 + BOSS
    enemies: [
      { type: NORMAL, count: 8, interval: 0.8 },
      { type: TANK, count: 3, interval: 2 },
      { type: BOSS, count: 1, interval: 0 }
    ],
    bonus: 50
  },

  // ===== 波次 11-15: 困难阶段 =====
  {
    // 波次 11: 快速 + 飞行大军
    enemies: [
      { type: FAST, count: 15, interval: 0.4 },
      { type: FLYING, count: 8, interval: 0.6 }
    ],
    bonus: 40
  },
  {
    // 波次 12: 坦克 + 快速混合
    enemies: [
      { type: TANK, count: 6, interval: 1.5 },
      { type: FAST, count: 10, interval: 0.5 }
    ],
    bonus: 40
  },
  {
    // 波次 13: 三种敌人混合
    enemies: [
      { type: NORMAL, count: 15, interval: 0.5 },
      { type: FLYING, count: 8, interval: 0.5 },
      { type: TANK, count: 3, interval: 2 }
    ],
    bonus: 45
  },
  {
    // 波次 14: 快速 + 坦克强化
    enemies: [
      { type: FAST, count: 20, interval: 0.3 },
      { type: TANK, count: 5, interval: 1.5 }
    ],
    bonus: 45
  },
  {
    // 波次 15: 双BOSS战
    enemies: [
      { type: TANK, count: 5, interval: 1.5 },
      { type: FLYING, count: 8, interval: 0.6 },
      { type: BOSS, count: 2, interval: 5 }
    ],
    bonus: 60
  },

  // ===== 波次 16-20: 终极挑战 =====
  {
    // 波次 16: 普通大军
    enemies: [
      { type: NORMAL, count: 20, interval: 0.3 },
      { type: FAST, count: 15, interval: 0.3 }
    ],
    bonus: 50
  },
  {
    // 波次 17: 坦克 + 飞行混合
    enemies: [
      { type: TANK, count: 8, interval: 1.2 },
      { type: FLYING, count: 12, interval: 0.4 }
    ],
    bonus: 55
  },
  {
    // 波次 18: 三种敌人高密度
    enemies: [
      { type: FAST, count: 20, interval: 0.25 },
      { type: TANK, count: 6, interval: 1 },
      { type: FLYING, count: 10, interval: 0.4 }
    ],
    bonus: 55
  },
  {
    // 波次 19: 三BOSS战
    enemies: [
      { type: TANK, count: 10, interval: 1 },
      { type: BOSS, count: 3, interval: 4 }
    ],
    bonus: 60
  },
  {
    // 波次 20: 最终决战 - 所有敌人类型混合
    enemies: [
      { type: NORMAL, count: 15, interval: 0.3 },
      { type: FAST, count: 15, interval: 0.25 },
      { type: TANK, count: 8, interval: 1 },
      { type: FLYING, count: 10, interval: 0.4 },
      { type: BOSS, count: 3, interval: 5 }
    ],
    bonus: 100
  }
];
