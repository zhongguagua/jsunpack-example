<template>
  <!--
    TowerDefense 主应用 Vue 组件
    游戏顶层容器组件,负责整合游戏核心逻辑和 UI 系统

    逆向前原代码逻辑命名或类命名: `var ge` (webcrack.js 行 4309-4409)
  -->
  <div
    class="tower-defense"
    @click.capture="focusContainer"
  >
    <!-- Three.js 渲染容器 -->
    <div
      ref="gameContainer"
      class="game-container"
    />

    <!-- HUD 和 塔面板 - 仅在游戏进行中或暂停时显示 -->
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

    <!-- 开始屏幕 - 仅在准备状态显示 -->
    <StartScreen
      v-if="gameState === 'ready'"
      class="start-screen-mount"
      @start="startGame"
    />

    <!-- 暂停遮罩 - 仅在暂停状态显示 -->
    <div
      v-if="gameState === 'paused'"
      class="overlay pause-overlay"
    >
      <div class="overlay-content">
        <h2>游戏暂停</h2>
        <p>当前波次:第 {{ waveInfo.current + 1 }} 波</p>
        <button
          class="btn-resume"
          @click="togglePause"
        >
          继续游戏
        </button>
        <p class="hint">
          按 ESC 继续
        </p>
      </div>
    </div>

    <!-- 游戏结束屏幕 - 失败 -->
    <GameOverScreen
      v-if="gameState === 'gameover'"
      :score="score"
      :wave="waveInfo.current"
      :victory="false"
      @restart="startGame"
    />

    <!-- 游戏结束屏幕 - 胜利 -->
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
 * TowerDefense 主组件
 *
 * 职责:
 * - 管理游戏状态 (READY/PLAYING/PAUSED/GAMEOVER/VICTORY)
 * - 管理玩家资源 (gold/lives/score)
 * - 管理波次信息
 * - 整合子组件 (HUD, TowerPanel, StartScreen, GameOverScreen)
 * - 与 Game 类双向通信
 * - 处理键盘事件 (ESC 暂停)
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
      // 游戏状态
      gameState: GAME_STATE.READY,

      // 玩家资源
      gold: 0,
      lives: 0,
      score: 0,

      // 波次信息
      waveInfo: {
        current: 0,
        total: 20,
        enemiesRemaining: 0,
        phase: 'waiting'
      },

      // 选中的塔
      selectedTower: null,

      // Game 实例
      game: null
    };
  },

  /**
   * 组件挂载后初始化
   * - 创建 Game 实例
   * - 设置回调函数
   * - 添加键盘事件监听
   */
  mounted() {
    this.initGame();

    // ESC 键暂停游戏
    this._onKeyDown = (e) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        this.togglePause();
      }
    };
    window.addEventListener('keydown', this._onKeyDown);
  },

  /**
   * 组件销毁前清理
   * - 销毁 Game 实例
   * - 移除键盘事件监听
   */
  beforeDestroy() {
    if (this.game) {
      this.game.destroy();
    }
    window.removeEventListener('keydown', this._onKeyDown);
  },

  methods: {
    /**
     * 初始化游戏实例
     * 创建 Game 类并设置所有回调函数
     */
    initGame() {
      // 在 game-container 中创建 Game 实例
      this.game = new Game(this.$refs.gameContainer);

      // 游戏状态变化回调
      this.game.onStateChange = (state) => {
        this.gameState = state;
      };

      // 金币变化回调
      this.game.onGoldChange = (gold) => {
        this.gold = gold;
      };

      // 生命值变化回调
      this.game.onLivesChange = (lives) => {
        this.lives = lives;
      };

      // 分数变化回调
      this.game.onScoreChange = (score) => {
        this.score = score;
      };

      // 波次变化回调
      this.game.onWaveChange = (waveInfo) => {
        this.waveInfo = waveInfo;
      };

      // 塔选择回调
      this.game.onTowerSelect = (tower) => {
        this.selectedTower = tower;
      };
    },

    /**
     * 启动游戏
     */
    startGame() {
      if (this.game) {
        this.game.start();
      }
    },

    /**
     * 切换暂停状态
     * 根据当前状态决定暂停或继续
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
     * 选择塔类型
     * @param {string} towerType - 塔类型
     */
    selectTowerType(towerType) {
      if (this.game) {
        this.game.selectTowerType(towerType);
      }
    },

    /**
     * 开始下一波
     */
    startNextWave() {
      if (this.game) {
        this.game.startNextWave();
      }
    },

    /**
     * 升级选中的塔
     */
    upgradeTower() {
      if (this.game && this.selectedTower) {
        this.game.upgradeTower(this.selectedTower);
      }
    },

    /**
     * 出售选中的塔
     */
    sellTower() {
      if (this.game && this.selectedTower) {
        this.game.sellTower(this.selectedTower);
      }
    },

    /**
     * 聚焦容器
     * 确保键盘事件能够正确触发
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

/* 暂停遮罩样式 */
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
