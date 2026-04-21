<template>
  <div class="hud">
    <!-- 顶部信息栏 -->
    <div class="hud-top">
      <!-- 金币显示 -->
      <div class="hud-item gold">
        <span class="hud-icon">★</span>
        <span class="hud-label">金币</span>
        <span class="hud-value">{{ gold }}</span>
      </div>

      <!-- 生命值显示 -->
      <div class="hud-item lives">
        <span class="hud-icon">♥</span>
        <span class="hud-label">生命</span>
        <span class="hud-value">{{ lives }}</span>
      </div>

      <!-- 波次显示 -->
      <div class="hud-item wave">
        <span class="hud-label">波次</span>
        <span class="hud-value">{{ wave.current + 1 }} / {{ wave.total }}</span>
      </div>

      <!-- 分数显示 -->
      <div class="hud-item score-display">
        <span class="hud-label">分数</span>
        <span class="hud-value score-val">{{ score.toLocaleString() }}</span>
      </div>

      <!-- 剩余敌人显示 -->
      <div class="hud-item enemies">
        <span class="hud-label">剩余敌人</span>
        <span class="hud-value">{{ wave.enemiesRemaining }}</span>
      </div>

      <!-- 下一波按钮 (仅在 waiting 或 complete 阶段显示) -->
      <button
        v-if="wave.phase === 'waiting' || wave.phase === 'complete'"
        class="btn-next-wave"
        @click="$emit('startWave')"
      >
        下一波 →
      </button>

      <!-- 暂停按钮 -->
      <button class="btn-pause" @click="$emit('pause')">
        <span class="pause-icon">❚❚</span>
      </button>
    </div>
  </div>
</template>

<script>
/**
 * HUD (抬头显示) Vue 组件
 * 逆向前原代码逻辑命名: `function V()` `var Z`
 *
 * 功能描述：
 * 游戏进行时显示的实时信息面板，包括：
 * - 金币 (★ 图标)
 * - 生命值 (♥ 图标)
 * - 当前波次/总波次
 * - 分数格式化显示
 * - 剩余敌人数量
 * - 下一波按钮 (仅在 waiting 或 complete 阶段显示)
 * - 暂停按钮
 */
export default {
  name: 'HUD',

  props: {
    // 金币数量
    gold: {
      type: Number,
      default: 0
    },

    // 生命值
    lives: {
      type: Number,
      default: 20
    },

    // 分数
    score: {
      type: Number,
      default: 0
    },

    // 波次信息对象
    wave: {
      type: Object,
      default: () => ({
        current: 0,           // 当前波次 (从 0 开始)
        total: 20,            // 总波次
        enemiesRemaining: 0,  // 剩余敌人数量
        phase: 'waiting'      // 波次阶段: 'waiting' | 'spawning' | 'complete'
      })
    }
  }
};
</script>

<style scoped>
/* 样式由外部 CSS 文件提供 */
</style>
