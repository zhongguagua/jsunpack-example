<template>
  <div class="overlay gameover-overlay">
    <!-- Background effects -->
    <div class="bg-grid" />
    <div class="bg-scanline" />

    <!-- Game over content -->
    <div class="gameover-content">
      <!-- Top glow effect -->
      <div class="content-glow-top" />

      <!-- Title (displays different text and styles based on victory status) -->
      <h2 class="gameover-title" :class="{ victory: victory }">
        {{ victory ? 'Victory!' : 'Castle Fallen' }}
      </h2>

      <!-- Final score -->
      <div class="final-score">
        <span class="final-label">Final Score</span>
        <span class="final-value" :class="{ victory: victory }">
          {{ score.toLocaleString() }}
        </span>
      </div>

      <!-- Statistics -->
      <div class="stats">
        <!-- Waves cleared -->
        <div class="stat-item">
          <span class="stat-label">Waves Cleared</span>
          <span class="stat-value" :class="{ victory: victory }">
            {{ wave + 1 }}
          </span>
        </div>

        <!-- Total waves -->
        <div class="stat-item">
          <span class="stat-label">Total Waves</span>
          <span class="stat-value" :class="{ victory: victory }">
            20
          </span>
        </div>
      </div>

      <!-- Play again button -->
      <button
        class="btn-restart"
        :class="{ victory: victory }"
        @click="$emit('restart')"
      >
        <span class="btn-text">Play Again</span>
        <span class="btn-glow" />
      </button>
    </div>
  </div>
</template>

<script>
/**
 * GameOverScreen (Game Over Screen) Vue component
 * Original code logic or class name before decompilation: `function ce()` `var pe`
 *
 * Feature description:
 * Game result screen, supporting both victory and defeat states, including:
 * - Dynamic background effects (grid + scanline)
 * - Title (switches style based on victory status)
 * - Final score display (supports thousand-separator formatting)
 * - Statistics (waves cleared / total waves 20)
 * - Play again button (switches style based on victory status)
 */
export default {
  name: 'GameOverScreen',

  props: {
    // Final score
    score: {
      type: Number,
      default: 0
    },

    // Waves cleared (starts from 0)
    wave: {
      type: Number,
      default: 0
    },

    // Whether victory was achieved
    victory: {
      type: Boolean,
      default: false
    }
  }
};
</script>

<style scoped>
/* Styles provided by external CSS files */
</style>
