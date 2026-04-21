<!--
  Vue 主应用组件
  应用程序的根组件，负责管理游戏整体状态和子组件渲染
  根据 gameState 动态显示不同的界面（开始界面、游戏中、暂停、游戏结束等）

  逆向前原代码逻辑命名或类命名: `function n()` 和 `function a()` (模块 3461)
-->
<template>
  <div id="app">
    <!-- 游戏主组件 -->
    <TowerDefense />
  </div>
</template>

<script>
/**
 * App 组件导出配置
 * 此组件为应用根组件，主要用于挂载 TowerDefense 游戏组件
 */
export default {
  name: 'App'
}
</script>

<style>
/**
 * 全局样式
 * 注意：具体的样式定义在原始 CSS 文件中
 */
#app {
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  overflow: hidden;
}
</style>
