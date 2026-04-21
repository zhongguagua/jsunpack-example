<template>
  <div class="start-overlay">
    <div class="start-content">
      <!-- Background effects -->
      <div class="bg-grid" />
      <div class="bg-scanline" />

      <!-- Title group -->
      <div class="title-group">
        <div class="title-badge">TOWER DEFENSE</div>
        <h1 class="game-title">
          <span class="title-line">Castle Defense</span>
        </h1>
        <p class="game-subtitle">CASTLE DEFENSE</p>
      </div>

      <!-- Game description -->
      <div class="game-desc">
        <p>Build defense towers and fend off enemy invasions!</p>
        <p>Strategically layout and upgrade towers to defend your castle</p>
      </div>

      <!-- Tower preview area -->
      <div class="tower-preview">
        <div
          v-for="tower in towers"
          :key="tower.name"
          class="preview-item"
        >
          <div class="preview-icon-wrap">
            <span class="preview-icon">{{ tower.icon }}</span>
          </div>
          <span class="preview-name">{{ tower.name }}</span>
          <span class="preview-desc">{{ tower.desc }}</span>
        </div>
      </div>

      <!-- Controls guide -->
      <div class="controls-info">
        <div class="control-row">
          <span class="key">
            <span class="key-inner">LMB</span>
          </span>
          <span class="label">Select/Place Tower</span>
        </div>
        <div class="control-row">
          <span class="key">
            <span class="key-inner">RMB</span>
          </span>
          <span class="label">Cancel Placement</span>
        </div>
        <div class="control-row">
          <span class="key">
            <span class="key-inner">ESC</span>
          </span>
          <span class="label">Pause Game</span>
        </div>
      </div>

      <!-- Start game button -->
      <button
        ref="startBtn"
        class="btn-start"
        :class="{ clicked: btnClicked }"
        @click="handleStart"
      >
        <span class="btn-text">Start Game</span>
        <span class="btn-glow" />
      </button>
    </div>
  </div>
</template>

<script>
/**
 * StartScreen (Start Screen) Vue component
 * Original code logic or class name before decompilation: `function ne()` `var oe` `var ae`
 *
 * Feature description:
 * Game startup screen, including:
 * - Dynamic background effects (grid + scanline)
 * - Game title group
 * - Game description
 * - Tower preview area (displays icon/name/description for 5 tower types)
 * - Controls guide (LMB/RMB/ESC)
 * - Start button (with click animation and glow effects)
 */
export default {
  name: 'StartScreen',

  data() {
    return {
      // Button click state (for animation effects)
      btnClicked: false,

      // Tower preview information array
      towers: [
        {
          icon: '🏹',
          name: 'Arrow Tower',
          desc: 'Fast Attack'
        },
        {
          icon: '💣',
          name: 'Cannon Tower',
          desc: 'Splash Damage'
        },
        {
          icon: '❄',
          name: 'Ice Tower',
          desc: 'Slow Enemies'
        },
        {
          icon: '⚡',
          name: 'Lightning Tower',
          desc: 'Chain Attack'
        },
        {
          icon: '🎯',
          name: 'Sniper Tower',
          desc: 'Long Range High DMG'
        }
      ]
    };
  },

  beforeUnmount() {
    // Cleanup before component destruction
    // Original code logic or class name before decompilation: `beforeDestroy() {}`
  },

  methods: {
    /**
     * Handle start game click event
     * Trigger button animation and emit start event
     */
    handleStart() {
      this.btnClicked = true;

      // Reset button state after 300ms
      setTimeout(() => {
        this.btnClicked = false;
      }, 300);

      // Emit start event to parent component
      this.$emit('start');
    }
  }
};
</script>

<style scoped>
/* Styles provided by external CSS files */
</style>
