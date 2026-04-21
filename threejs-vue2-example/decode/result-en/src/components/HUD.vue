<template>
  <div class="hud">
    <!-- Top information bar -->
    <div class="hud-top">
      <!-- Gold display -->
      <div class="hud-item gold">
        <span class="hud-icon">★</span>
        <span class="hud-label">Gold</span>
        <span class="hud-value">{{ gold }}</span>
      </div>

      <!-- Lives display -->
      <div class="hud-item lives">
        <span class="hud-icon">♥</span>
        <span class="hud-label">Lives</span>
        <span class="hud-value">{{ lives }}</span>
      </div>

      <!-- Wave display -->
      <div class="hud-item wave">
        <span class="hud-label">Wave</span>
        <span class="hud-value">{{ wave.current + 1 }} / {{ wave.total }}</span>
      </div>

      <!-- Score display -->
      <div class="hud-item score-display">
        <span class="hud-label">Score</span>
        <span class="hud-value score-val">{{ score.toLocaleString() }}</span>
      </div>

      <!-- Remaining enemies display -->
      <div class="hud-item enemies">
        <span class="hud-label">Enemies</span>
        <span class="hud-value">{{ wave.enemiesRemaining }}</span>
      </div>

      <!-- Next wave button (only shown during waiting or complete phase) -->
      <button
        v-if="wave.phase === 'waiting' || wave.phase === 'complete'"
        class="btn-next-wave"
        @click="$emit('startWave')"
      >
        Next Wave →
      </button>

      <!-- Pause button -->
      <button class="btn-pause" @click="$emit('pause')">
        <span class="pause-icon">❚❚</span>
      </button>
    </div>
  </div>
</template>

<script>
/**
 * HUD (Heads-Up Display) Vue component
 * Original code logic or class name before decompilation: `function V()` `var Z`
 *
 * Feature description:
 * Real-time information panel displayed during gameplay, including:
 * - Gold (★ icon)
 * - Lives (♥ icon)
 * - Current wave / total waves
 * - Score formatted display
 * - Remaining enemy count
 * - Next wave button (only shown during waiting or complete phase)
 * - Pause button
 */
export default {
  name: 'HUD',

  props: {
    // Gold amount
    gold: {
      type: Number,
      default: 0
    },

    // Lives
    lives: {
      type: Number,
      default: 20
    },

    // Score
    score: {
      type: Number,
      default: 0
    },

    // Wave information object
    wave: {
      type: Object,
      default: () => ({
        current: 0,           // Current wave (starts from 0)
        total: 20,            // Total waves
        enemiesRemaining: 0,  // Remaining enemy count
        phase: 'waiting'      // Wave phase: 'waiting' | 'spawning' | 'complete'
      })
    }
  }
};
</script>

<style scoped>
/* Styles provided by external CSS files */
</style>
