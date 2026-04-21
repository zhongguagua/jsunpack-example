<template>
  <div class="tower-panel">
    <!-- Tower selection view (shown when no tower is selected) -->
    <div v-if="!selectedTower" class="tower-bar">
      <div
        v-for="tower in towerTypes"
        :key="tower.type"
        class="tower-card"
        :class="{ disabled: gold < tower.cost }"
        @click="handleSelectType(tower)"
      >
        <!-- Tower icon -->
        <div
          class="tower-icon"
          :style="{ backgroundColor: tower.iconColor }"
        >
          <span>{{ tower.icon }}</span>
        </div>

        <!-- Tower info -->
        <div class="tower-info">
          <div class="tower-name">{{ tower.name }}</div>
          <div class="tower-cost">★ {{ tower.cost }}</div>
        </div>
      </div>
    </div>

    <!-- Selected tower info view (shown when a tower is selected) -->
    <div v-else class="selected-info">
      <!-- Title bar -->
      <div class="sel-header">
        <span class="sel-name">
          {{ getTowerName(selectedTower) }} Lv.{{ selectedTower.level + 1 }}
        </span>
        <button class="btn-close-sel" @click="$emit('select-type', null)">
          ×
        </button>
      </div>

      <!-- Stat bars -->
      <div class="sel-stats">
        <!-- Damage stat -->
        <div class="stat-row">
          <span class="stat-label">Damage</span>
          <div class="stat-bar-wrap">
            <div
              class="stat-bar stat-bar-damage"
              :style="{ width: getDamagePercent() + '%' }"
            />
          </div>
          <span class="stat-value">{{ getCurrentStat('damage') }}</span>
        </div>

        <!-- Range stat -->
        <div class="stat-row">
          <span class="stat-label">Range</span>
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

        <!-- Fire rate stat -->
        <div class="stat-row">
          <span class="stat-label">Speed</span>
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

      <!-- Action buttons -->
      <div class="sel-actions">
        <!-- Upgrade button (shown when below level 3) -->
        <button
          v-if="selectedTower.level < 2"
          class="btn-upgrade"
          :class="{ disabled: gold < getUpgradeCost() }"
          @click="handleUpgrade"
        >
          Upgrade (★{{ getUpgradeCost() }})
        </button>

        <!-- Sell button -->
        <button class="btn-sell" @click="$emit('sell')">
          Sell (★{{ getSellValue() }})
        </button>
      </div>
    </div>
  </div>
</template>

<script>
/**
 * TowerPanel (Tower Panel) Vue component
 * Original code logic or class name before decompilation: `function Q()` `var ee`
 *
 * Feature description:
 * Tower defense build and upgrade management interface, containing two view modes:
 * 1. Tower selection view - displays cards for 5 tower types, including icon, name, cost
 * 2. Selected tower info view - displays selected tower's stats, upgrade button, and sell button
 */
import { TOWER, TOWER_STATS } from '../config/GameConstants.js';

export default {
  name: 'TowerPanel',

  props: {
    // Gold amount
    gold: {
      type: Number,
      default: 0
    },

    // Selected tower instance
    selectedTower: {
      type: Object,
      default: null
    }
  },

  computed: {
    /**
     * Tower type configuration array
     * Contains display information for 5 tower types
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
     * Get tower name
     * @param {Object} tower - Tower instance
     * @returns {string} Tower name
     */
    getTowerName(tower) {
      return TOWER_STATS[tower.type].name;
    },

    /**
     * Get the stat value for the current level
     * @param {string} stat - Stat name ('damage' | 'range' | 'fireRate')
     * @returns {number} Stat value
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
     * Calculate damage percentage (relative to maximum value)
     * @returns {number} Damage percentage (0-100)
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
     * Calculate range percentage (relative to maximum value)
     * @returns {number} Range percentage (0-100)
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
     * Calculate fire rate percentage (lower fire rate is better, so minimum is used as baseline)
     * @returns {number} Fire rate percentage (0-100)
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
     * Calculate upgrade cost
     * @returns {number} Gold required for upgrade
     */
    getUpgradeCost() {
      if (!this.selectedTower || this.selectedTower.level >= 2) {
        return 0;
      }
      const stats = TOWER_STATS[this.selectedTower.type];
      return stats.cost[this.selectedTower.level + 1] || 0;
    },

    /**
     * Calculate sell value
     * Returns 60% of total investment across all levels
     * @returns {number} Gold received from selling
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
     * Handle tower type selection
     * @param {Object} tower - Tower type configuration
     */
    handleSelectType(tower) {
      if (this.gold >= tower.cost) {
        this.$emit('select-type', tower.type);
      }
    },

    /**
     * Handle upgrade action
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
/* Styles provided by external CSS files */
</style>
