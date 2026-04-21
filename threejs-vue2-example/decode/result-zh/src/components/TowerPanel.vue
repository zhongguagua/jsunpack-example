<template>
  <div class="tower-panel">
    <!-- 塔选择视图 (未选中塔时显示) -->
    <div v-if="!selectedTower" class="tower-bar">
      <div
        v-for="tower in towerTypes"
        :key="tower.type"
        class="tower-card"
        :class="{ disabled: gold < tower.cost }"
        @click="handleSelectType(tower)"
      >
        <!-- 塔图标 -->
        <div
          class="tower-icon"
          :style="{ backgroundColor: tower.iconColor }"
        >
          <span>{{ tower.icon }}</span>
        </div>

        <!-- 塔信息 -->
        <div class="tower-info">
          <div class="tower-name">{{ tower.name }}</div>
          <div class="tower-cost">★ {{ tower.cost }}</div>
        </div>
      </div>
    </div>

    <!-- 已选塔信息视图 (选中塔时显示) -->
    <div v-else class="selected-info">
      <!-- 标题栏 -->
      <div class="sel-header">
        <span class="sel-name">
          {{ getTowerName(selectedTower) }} Lv.{{ selectedTower.level + 1 }}
        </span>
        <button class="btn-close-sel" @click="$emit('select-type', null)">
          ×
        </button>
      </div>

      <!-- 属性条 -->
      <div class="sel-stats">
        <!-- 伤害属性 -->
        <div class="stat-row">
          <span class="stat-label">伤害</span>
          <div class="stat-bar-wrap">
            <div
              class="stat-bar stat-bar-damage"
              :style="{ width: getDamagePercent() + '%' }"
            />
          </div>
          <span class="stat-value">{{ getCurrentStat('damage') }}</span>
        </div>

        <!-- 射程属性 -->
        <div class="stat-row">
          <span class="stat-label">射程</span>
          <div class="stat-bar-wrap">
            <div
              class="stat-bar stat-bar-range"
              :style="{ width: getRangePercent() + '%' }"
            />
          </div>
          <span class="stat-value">
            {{ getCurrentStat('range').toFixed(1) }}
          </span>
        </div>

        <!-- 攻速属性 -->
        <div class="stat-row">
          <span class="stat-label">攻速</span>
          <div class="stat-bar-wrap">
            <div
              class="stat-bar stat-bar-speed"
              :style="{ width: getFireRatePercent() + '%' }"
            />
          </div>
          <span class="stat-value">
            {{ getCurrentStat('fireRate').toFixed(2) }}s
          </span>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="sel-actions">
        <!-- 升级按钮 (低于 3 级时显示) -->
        <button
          v-if="selectedTower.level < 2"
          class="btn-upgrade"
          :class="{ disabled: gold < getUpgradeCost() }"
          @click="handleUpgrade"
        >
          升级 (★{{ getUpgradeCost() }})
        </button>

        <!-- 出售按钮 -->
        <button class="btn-sell" @click="$emit('sell')">
          出售 (★{{ getSellValue() }})
        </button>
      </div>
    </div>
  </div>
</template>

<script>
/**
 * TowerPanel (塔面板) Vue 组件
 * 逆向前原代码逻辑命名: `function Q()` `var ee`
 *
 * 功能描述：
 * 塔防建造和升级管理界面，包含两种视图模式：
 * 1. 塔选择视图 - 显示 5 种塔类型的卡片，包含图标、名称、造价
 * 2. 已选塔信息视图 - 显示选中塔的属性、升级按钮和出售按钮
 */
import { TOWER, TOWER_STATS } from '../config/GameConstants.js';

export default {
  name: 'TowerPanel',

  props: {
    // 金币数量
    gold: {
      type: Number,
      default: 0
    },

    // 选中的塔实例
    selectedTower: {
      type: Object,
      default: null
    }
  },

  computed: {
    /**
     * 塔类型配置数组
     * 包含 5 种塔类型的显示信息
     */
    towerTypes() {
      return [
        {
          type: TOWER.TYPES.ARROW,
          ...TOWER_STATS[TOWER.TYPES.ARROW],
          icon: '🏹',
          iconColor: '#44aa44',
          cost: TOWER_STATS[TOWER.TYPES.ARROW].cost[0]
        },
        {
          type: TOWER.TYPES.CANNON,
          ...TOWER_STATS[TOWER.TYPES.CANNON],
          icon: '💣',
          iconColor: '#cc6633',
          cost: TOWER_STATS[TOWER.TYPES.CANNON].cost[0]
        },
        {
          type: TOWER.TYPES.ICE,
          ...TOWER_STATS[TOWER.TYPES.ICE],
          icon: '❄',
          iconColor: '#4488cc',
          cost: TOWER_STATS[TOWER.TYPES.ICE].cost[0]
        },
        {
          type: TOWER.TYPES.LIGHTNING,
          ...TOWER_STATS[TOWER.TYPES.LIGHTNING],
          icon: '⚡',
          iconColor: '#aaaa44',
          cost: TOWER_STATS[TOWER.TYPES.LIGHTNING].cost[0]
        },
        {
          type: TOWER.TYPES.SNIPER,
          ...TOWER_STATS[TOWER.TYPES.SNIPER],
          icon: '🎯',
          iconColor: '#884488',
          cost: TOWER_STATS[TOWER.TYPES.SNIPER].cost[0]
        }
      ];
    }
  },

  methods: {
    /**
     * 获取塔的名称
     * @param {Object} tower - 塔实例
     * @returns {string} 塔名称
     */
    getTowerName(tower) {
      return TOWER_STATS[tower.type].name;
    },

    /**
     * 获取当前等级的属性值
     * @param {string} stat - 属性名称 ('damage' | 'range' | 'fireRate')
     * @returns {number} 属性值
     */
    getCurrentStat(stat) {
      if (!this.selectedTower) {
        return 0;
      }
      const stats = TOWER_STATS[this.selectedTower.type];
      if (stats[stat]) {
        return stats[stat][this.selectedTower.level];
      }
      return 0;
    },

    /**
     * 计算伤害百分比 (相对于最大值)
     * @returns {number} 伤害百分比 (0-100)
     */
    getDamagePercent() {
      if (!this.selectedTower) {
        return 0;
      }
      const stats = TOWER_STATS[this.selectedTower.type];
      const damage = stats.damage;
      const maxDamage = Math.max(...damage);
      const currentDamage = damage[this.selectedTower.level] || 0;
      return (currentDamage / maxDamage) * 100;
    },

    /**
     * 计算射程百分比 (相对于最大值)
     * @returns {number} 射程百分比 (0-100)
     */
    getRangePercent() {
      if (!this.selectedTower) {
        return 0;
      }
      const stats = TOWER_STATS[this.selectedTower.type];
      const range = stats.range;
      const maxRange = Math.max(...range);
      const currentRange = range[this.selectedTower.level] || 0;
      return (currentRange / maxRange) * 100;
    },

    /**
     * 计算攻速百分比 (攻速越小越好，所以用最小值做基准)
     * @returns {number} 攻速百分比 (0-100)
     */
    getFireRatePercent() {
      if (!this.selectedTower) {
        return 0;
      }
      const stats = TOWER_STATS[this.selectedTower.type];
      const fireRate = stats.fireRate;
      const minFireRate = Math.min(...fireRate);
      const currentFireRate = fireRate[this.selectedTower.level] || 0;
      return (minFireRate / currentFireRate) * 100;
    },

    /**
     * 计算升级费用
     * @returns {number} 升级所需金币
     */
    getUpgradeCost() {
      if (!this.selectedTower || this.selectedTower.level >= 2) {
        return 0;
      }
      const stats = TOWER_STATS[this.selectedTower.type];
      return stats.cost[this.selectedTower.level + 1] || 0;
    },

    /**
     * 计算出售价值
     * 返还所有等级总投入的 60%
     * @returns {number} 出售获得的金币
     */
    getSellValue() {
      if (!this.selectedTower) {
        return 0;
      }
      const stats = TOWER_STATS[this.selectedTower.type];
      let totalCost = 0;
      for (let i = 0; i <= this.selectedTower.level; i++) {
        totalCost += stats.cost[i];
      }
      return Math.floor(totalCost * 0.6);
    },

    /**
     * 处理塔类型选择
     * @param {Object} tower - 塔类型配置
     */
    handleSelectType(tower) {
      if (this.gold >= tower.cost) {
        this.$emit('select-type', tower.type);
      }
    },

    /**
     * 处理升级操作
     */
    handleUpgrade() {
      if (this.gold >= this.getUpgradeCost()) {
        this.$emit('upgrade');
      }
    }
  }
};
</script>

<style scoped>
/* 样式由外部 CSS 文件提供 */
</style>
