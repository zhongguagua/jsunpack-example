<template>
  <!--
    TowerDefense main application Vue component
    Top-level game container component, responsible for integrating core game logic and UI systems

    Original code logic or class name before decompilation: `var ge` (webcrack.js line 4309-4409)
  -->
  <div
    class="tower-defense"
    @click.capture="focusContainer"
  >
    <!-- Three.js rendering container -->
    <div
      ref="gameContainer"
      class="game-container"
    />

    <!-- HUD and Tower Panel - only displayed when game is in progress or paused -->
    <template v-if="gameState === 'playing' || gameState === 'paused'">
      <HUD
        :gold="gold"
        :lives="lives"
        :score="score"
        :wave="waveInfo"
        @pause="togglePause"
        @startWave="startNextWave"
      />

      <TowerPanel
        :gold="gold"
        :selected-tower="selectedTower"
        @select-type="selectTowerType"
        @upgrade="upgradeTower"
        @sell="sellTower"
      />
    </template>

    <!-- Start screen - only displayed in ready state -->
    <StartScreen
      v-if="gameState === 'ready'"
      class="start-screen-mount"
      @start="startGame"
    />

    <!-- Pause overlay - only displayed in paused state -->
    <div
      v-if="gameState === 'paused'"
      class="overlay pause-overlay"
    >
      <div class="overlay-content">
        <h2>Game Paused</h2>
        <p>Current Wave: Wave {{ waveInfo.current + 1 }}</p>
        <button
          class="btn-resume"
          @click="togglePause"
        >
          Resume Game
        </button>
        <p class="hint">
          Press ESC to resume
        </p>
      </div>
    </div>

    <!-- Game over screen - defeat -->
    <GameOverScreen
      v-if="gameState === 'gameover'"
      :score="score"
      :wave="waveInfo.current"
      :victory="false"
      @restart="startGame"
    />

    <!-- Game over screen - victory -->
    <GameOverScreen
      v-if="gameState === 'victory'"
      :score="score"
      :wave="waveInfo.current"
      :victory="true"
      @restart="startGame"
    />
  </div>
</template>

<script>
import Game from '../core/Game.js';
import { GAME_STATE } from '../config/GameConstants.js';
import HUD from './HUD.vue';
import TowerPanel from './TowerPanel.vue';
import StartScreen from './StartScreen.vue';
import GameOverScreen from './GameOverScreen.vue';

/**
 * TowerDefense main component
 *
 * Responsibilities:
 * - Manage game state (READY/PLAYING/PAUSED/GAMEOVER/VICTORY)
 * - Manage player resources (gold/lives/score)
 * - Manage wave information
 * - Integrate child components (HUD, TowerPanel, StartScreen, GameOverScreen)
 * - Two-way communication with Game class
 * - Handle keyboard events (ESC to pause)
 */
export default {
  name: 'TowerDefense',

  components: {
    HUD,
    TowerPanel,
    StartScreen,
    GameOverScreen
  },

  data() {
    return {
      // Game state
      gameState: GAME_STATE.READY,

      // Player resources
      gold: 0,
      lives: 0,
      score: 0,

      // Wave information
      waveInfo: {
        current: 0,
        total: 20,
        enemiesRemaining: 0,
        phase: 'waiting'
      },

      // Selected tower
      selectedTower: null,

      // Game instance
      game: null
    };
  },

  /**
   * Initialization after component is mounted
   * - Create Game instance
   * - Set callback functions
   * - Add keyboard event listener
   */
  mounted() {
    this.initGame();

    // ESC key to pause game
    this._onKeyDown = (e) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        this.togglePause();
      }
    };
    window.addEventListener('keydown', this._onKeyDown);
  },

  /**
   * Cleanup before component is destroyed
   * - Destroy Game instance
   * - Remove keyboard event listener
   */
  beforeDestroy() {
    if (this.game) {
      this.game.destroy();
    }
    window.removeEventListener('keydown', this._onKeyDown);
  },

  methods: {
    /**
     * Initialize game instance
     * Create Game class and set all callback functions
     */
    initGame() {
      // Create Game instance in game-container
      this.game = new Game(this.$refs.gameContainer);

      // Game state change callback
      this.game.onStateChange = (state) => {
        this.gameState = state;
      };

      // Gold change callback
      this.game.onGoldChange = (gold) => {
        this.gold = gold;
      };

      // Lives change callback
      this.game.onLivesChange = (lives) => {
        this.lives = lives;
      };

      // Score change callback
      this.game.onScoreChange = (score) => {
        this.score = score;
      };

      // Wave change callback
      this.game.onWaveChange = (waveInfo) => {
        this.waveInfo = waveInfo;
      };

      // Tower selection callback
      this.game.onTowerSelect = (tower) => {
        this.selectedTower = tower;
      };
    },

    /**
     * Start the game
     */
    startGame() {
      if (this.game) {
        this.game.start();
      }
    },

    /**
     * Toggle pause state
     * Pause or resume based on current state
     */
    togglePause() {
      if (this.game) {
        if (this.game.state === GAME_STATE.PLAYING) {
          this.game.pause();
        } else if (this.game.state === GAME_STATE.PAUSED) {
          this.game.resume();
        }
      }
    },

    /**
     * Select tower type
     * @param {string} towerType - Tower type
     */
    selectTowerType(towerType) {
      if (this.game) {
        this.game.selectTowerType(towerType);
      }
    },

    /**
     * Start next wave
     */
    startNextWave() {
      if (this.game) {
        this.game.startNextWave();
      }
    },

    /**
     * Upgrade the selected tower
     */
    upgradeTower() {
      if (this.game && this.selectedTower) {
        this.game.upgradeTower(this.selectedTower);
      }
    },

    /**
     * Sell the selected tower
     */
    sellTower() {
      if (this.game && this.selectedTower) {
        this.game.sellTower(this.selectedTower);
      }
    },

    /**
     * Focus container
     * Ensure keyboard events can be triggered correctly
     */
    focusContainer() {
      this.$el.focus();
    }
  }
};
</script>

<style scoped>
.tower-defense {
  position: relative;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  cursor: default;
}

.game-container {
  width: 100%;
  height: 100%;
  position: relative;
  z-index: 1;
}

/* Pause overlay styles */
.pause-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(5px);
}

.pause-overlay .overlay-content {
  text-align: center;
  color: white;
  animation: fadeIn 0.3s ease-in;
}

.pause-overlay h2 {
  font-size: 3rem;
  margin-bottom: 1rem;
  color: #ffcc00;
  text-shadow: 0 0 20px rgba(255, 204, 0, 0.5);
}

.pause-overlay p {
  font-size: 1.5rem;
  margin-bottom: 2rem;
  color: #ccc;
}

.btn-resume {
  padding: 1rem 3rem;
  font-size: 1.2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.btn-resume:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
}

.btn-resume:active {
  transform: translateY(0);
}

.hint {
  margin-top: 1.5rem !important;
  font-size: 1rem !important;
  color: #888 !important;
  font-style: italic;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
