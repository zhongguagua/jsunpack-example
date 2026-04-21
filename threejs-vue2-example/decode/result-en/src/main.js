/**
 * Vue application startup code
 *
 * This is the entry startup logic for the entire Vue application
 * - Disable Vue production tips
 * - Create Vue root instance
 * - Mount to the DOM's #app element
 *
 * Original code logic or class name before decompilation: `i.Ay.config.productionTip = false; new i.Ay(...)` (webcrack.js line 4422-4425)
 */

import Vue from 'vue';
import App from './App.vue';

// Disable Vue production tips
Vue.config.productionTip = false;

// Create Vue root instance and mount to #app element
new Vue({
  render: (h) => h(App)
}).$mount('#app');
