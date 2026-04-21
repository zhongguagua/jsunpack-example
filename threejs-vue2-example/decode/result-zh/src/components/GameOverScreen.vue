<template>
  <div class="overlay gameover-overlay">
    <!-- 背景效果 -->
    <div class="bg-grid" />
    <div class="bg-scanline" />

    <!-- 游戏结束内容 -->
    <div class="gameover-content">
      <!-- 顶部发光效果 -->
      <div class="content-glow-top" />

      <!-- 标题 (根据胜利状态显示不同文本和样式) -->
      <h2 class="gameover-title" :class="{ victory: victory }">
        {{ victory ? '胜利!' : '城堡沦陷' }}
      </h2>

      <!-- 最终得分 -->
      <div class="final-score">
        <span class="final-label">最终得分</span>
        <span class="final-value" :class="{ victory: victory }">
          {{ score.toLocaleString() }}
        </span>
      </div>

      <!-- 统计信息 -->
      <div class="stats">
        <!-- 通过波次 -->
        <div class="stat-item">
          <span class="stat-label">通过波次</span>
          <span class="stat-value" :class="{ victory: victory }">
            {{ wave + 1 }}
          </span>
        </div>

        <!-- 总波次 -->
        <div class="stat-item">
          <span class="stat-label">总波次</span>
          <span class="stat-value" :class="{ victory: victory }">
            20
          </span>
        </div>
      </div>

      <!-- 再来一局按钮 -->
      <button
        class="btn-restart"
        :class="{ victory: victory }"
        @click="$emit('restart')"
      >
        <span class="btn-text">再来一局</span>
        <span class="btn-glow" />
      </button>
    </div>
  </div>
</template>

<script>
/**
 * GameOverScreen (游戏结束界面) Vue 组件
 * 逆向前原代码逻辑命名: `function ce()` `var pe`
 *
 * 功能描述：
 * 游戏结算画面，支持胜利和失败两种状态显示，包含：
 * - 动态背景效果 (网格 + 扫描线)
 * - 标题 (根据 victory 状态切换样式)
 * - 最终分数显示 (支持千分位格式化)
 * - 统计信息 (通过波次/总波次 20)
 * - 再来一局按钮 (根据 victory 状态切换样式)
 */
export default {
  name: 'GameOverScreen',

  props: {
    // 最终分数
    score: {
      type: Number,
      default: 0
    },

    // 通过的波次 (从 0 开始)
    wave: {
      type: Number,
      default: 0
    },

    // 是否胜利
    victory: {
      type: Boolean,
      default: false
    }
  }
};
</script>

<style scoped>
/* 样式由外部 CSS 文件提供 */
</style>
