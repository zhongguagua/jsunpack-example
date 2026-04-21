<template>
  <div class="start-overlay">
    <div class="start-content">
      <!-- 背景效果 -->
      <div class="bg-grid" />
      <div class="bg-scanline" />

      <!-- 标题组 -->
      <div class="title-group">
        <div class="title-badge">TOWER DEFENSE</div>
        <h1 class="game-title">
          <span class="title-line">城堡守卫战</span>
        </h1>
        <p class="game-subtitle">CASTLE DEFENSE</p>
      </div>

      <!-- 游戏说明 -->
      <div class="game-desc">
        <p>建造防御塔，抵御敌人入侵！</p>
        <p>合理布局，升级塔防，守护你的城堡</p>
      </div>

      <!-- 塔预览区域 -->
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

      <!-- 操作说明 -->
      <div class="controls-info">
        <div class="control-row">
          <span class="key">
            <span class="key-inner">LMB</span>
          </span>
          <span class="label">选择/放置塔</span>
        </div>
        <div class="control-row">
          <span class="key">
            <span class="key-inner">RMB</span>
          </span>
          <span class="label">取消放置</span>
        </div>
        <div class="control-row">
          <span class="key">
            <span class="key-inner">ESC</span>
          </span>
          <span class="label">暂停游戏</span>
        </div>
      </div>

      <!-- 开始游戏按钮 -->
      <button
        ref="startBtn"
        class="btn-start"
        :class="{ clicked: btnClicked }"
        @click="handleStart"
      >
        <span class="btn-text">开始游戏</span>
        <span class="btn-glow" />
      </button>
    </div>
  </div>
</template>

<script>
/**
 * StartScreen (开始界面) Vue 组件
 * 逆向前原代码逻辑命名: `function ne()` `var oe` `var ae`
 *
 * 功能描述：
 * 游戏启动画面，包含：
 * - 动态背景效果 (网格 + 扫描线)
 * - 游戏标题组
 * - 游戏说明
 * - 塔预览区域 (显示 5 种塔的图标/名称/描述)
 * - 操作说明 (LMB/RMB/ESC)
 * - 开始按钮 (带点击动画效果和发光特效)
 */
export default {
  name: 'StartScreen',

  data() {
    return {
      // 按钮点击状态 (用于动画效果)
      btnClicked: false,

      // 塔预览信息数组
      towers: [
        {
          icon: '🏹',
          name: '箭塔',
          desc: '快速攻击'
        },
        {
          icon: '💣',
          name: '炮塔',
          desc: '范围伤害'
        },
        {
          icon: '❄',
          name: '冰塔',
          desc: '减速敌人'
        },
        {
          icon: '⚡',
          name: '电塔',
          desc: '链式攻击'
        },
        {
          icon: '🎯',
          name: '狙击塔',
          desc: '远程高伤'
        }
      ]
    };
  },

  beforeUnmount() {
    // 组件销毁前的清理工作
    // 逆向前原代码逻辑命名: `beforeDestroy() {}`
  },

  methods: {
    /**
     * 处理开始游戏点击事件
     * 触发按钮动画并发送 start 事件
     */
    handleStart() {
      this.btnClicked = true;

      // 300ms 后重置按钮状态
      setTimeout(() => {
        this.btnClicked = false;
      }, 300);

      // 发送 start 事件到父组件
      this.$emit('start');
    }
  }
};
</script>

<style scoped>
/* 样式由外部 CSS 文件提供 */
</style>
