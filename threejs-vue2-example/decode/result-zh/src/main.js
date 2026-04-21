/**
 * Vue 应用启动代码
 *
 * 这是整个 Vue 应用的入口启动逻辑
 * - 禁用 Vue 生产提示
 * - 创建 Vue 根实例
 * - 挂载到 DOM 的 #app 元素
 *
 * 逆向前原代码逻辑命名或类命名: `i.Ay.config.productionTip = false; new i.Ay(...)` (webcrack.js 行 4422-4425)
 */

import Vue from 'vue';
import App from './App.vue';

// 禁用 Vue 生产提示
Vue.config.productionTip = false;

// 创建 Vue 根实例并挂载到 #app 元素
new Vue({
  render: (h) => h(App)
}).$mount('#app');
