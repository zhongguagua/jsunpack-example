<!--
  Vue main application component
  The root component of the application, responsible for managing the overall game state and child component rendering
  Dynamically displays different interfaces based on gameState (start screen, in-game, paused, game over, etc.)

  Original code logic or class name before decompilation: `function n()` and `function a()` (module 3461)
-->
<template>
  <div id="app">
    <!-- Game main component -->
    <TowerDefense />
  </div>
</template>

<script>
/**
 * App component export configuration
 * This component is the application root component, mainly used to mount the TowerDefense game component
 */
export default {
  name: 'App'
}
</script>

<style>
/**
 * Global styles
 * Note: Specific style definitions are in the original CSS files
 */
#app {
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  overflow: hidden;
}
</style>
