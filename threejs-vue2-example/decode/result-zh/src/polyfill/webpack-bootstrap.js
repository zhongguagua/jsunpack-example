/**
 * Webpack 应用启动入口
 *
 * Webpack 应用的启动和初始化逻辑
 * - 设置 chunk 加载状态表
 * - 初始化全局 webpackChunkdemo 加载器
 * - 处理已存在的 chunk 队列
 * - 启动主入口模块 (模块 3461)
 *
 * 这是整个 Webpack 应用的启动点,负责初始化模块系统并加载入口模块
 *
 * 逆向前原代码逻辑命名或类命名: 各种初始化逻辑 (webcrack.js 行 4536-4578)
 */

import s from './webpack-runtime.js';

/**
 * Chunk 加载状态表
 * 记录每个 chunk 的加载状态
 * - 0: 未加载
 * - 其他值: 已加载或加载中
 *
 * @type {Object.<number, number>}
 */
var e = {
  524: 0  // chunk 524 已加载
};

/**
 * Chunk 状态检查函数
 * 检查指定 chunk 是否已加载
 *
 * @param {number} t - chunk ID
 * @returns {boolean} 是否已加载 (状态为 0 表示已加载)
 *
 * 逆向前原代码逻辑命名或类命名: `s.O.j = function(t)` (webcrack.js 行 4540-4542)
 */
s.O.j = function (t) {
  return e[t] === 0;
};

/**
 * Chunk 处理函数
 * 处理 chunk 加载、依赖注入和模块注册
 *
 * @param {number} t - 占位参数 (未使用)
 * @param {Array} i - chunk 数据数组
 *   - i[0]: 依赖 chunk ID 数组
 *   - i[1]: 模块注册表对象
 *   - i[2]: 可选的回调函数
 *
 * 逆向前原代码逻辑命名或类命名: `function t(t, i)` (webcrack.js 行 4543-4570)
 */
function t(t, i) {
  var n;        // 临时变量
  var o;        // 临时变量
  var a = i[0]; // 依赖 chunk ID 数组
  var r = i[1]; // 模块注册表对象
  var h = i[2]; // 可选的回调函数
  var l = 0;    // 计数器

  // 检查是否有未加载的依赖
  if (a.some(function (t) {
    return e[t] !== 0;
  })) {
    // 如果有未加载的依赖
    // 遍历模块注册表,注册所有模块
    for (n in r) {
      if (s.o(r, n)) {
        // 将模块注册到 webpack 运行时
        s.m[n] = r[n];
      }
    }

    // 如果有回调函数,执行它
    if (h) {
      var c = h(s);
    }
  }

  // 处理依赖 chunk 队列
  for (t && t(i); l < a.length; l++) {
    o = a[l];

    // 如果 chunk 已加载且有回调
    if (s.o(e, o) && e[o]) {
      e[o][0]();  // 执行 chunk 的回调
    }

    // 标记 chunk 为已加载
    e[o] = 0;
  }

  // 继续处理异步 chunk 加载
  return s.O(c);
}

/**
 * 全局 chunk 加载器数组
 * 存储 webpackChunkdemo 的所有 chunk 数据
 *
 * @type {Array}
 */
var i = self.webpackChunkdemo = self.webpackChunkdemo || [];

// 处理已存在的 chunk 队列
// 在应用启动前可能已经有一些 chunk 被添加到队列中
i.forEach(t.bind(null, 0));

// 重写 push 方法
// 新增的 chunk 会自动通过 t 函数处理
i.push = t.bind(null, i.push.bind(i));

/**
 * 启动主入口模块
 *
 * 加载 chunk 504,然后执行模块 3461 (App 模块)
 * 这是整个应用的启动点
 *
 * 逆向前原代码逻辑命名或类命名: `s(O(undefined, [504], ...))` (webcrack.js 行 4575-4577)
 */
var i = s.O(undefined, [504], function () {
  return s(3461);  // 加载并执行模块 3461 (App.vue)
});

// 继续处理剩余的异步 chunk
i = s.O(i);

/**
 * 使用说明:
 *
 * 1. Chunk 加载状态:
 *    - e 对象记录每个 chunk 的加载状态
 *    - 0 表示已加载,其他值表示未加载或加载中
 *
 * 2. Chunk 处理流程:
 *    a. 检查依赖 chunk 是否都已加载
 *    b. 如果有未加载的依赖,注册模块到 s.m
 *    c. 执行回调函数 (如果有)
 *    d. 处理依赖 chunk 队列
 *    e. 标记所有依赖为已加载
 *    f. 继续处理异步 chunk
 *
 * 3. 全局 Chunk 加载器:
 *    - self.webpackChunkdemo 是全局的 chunk 队列
 *    - 已存在的 chunk 会立即处理
 *    - 新增的 chunk 会通过重写的 push 方法自动处理
 *
 * 4. 主入口模块:
 *    - 模块 3461 是应用的根模块 (App.vue)
 *    - 通过 chunk 504 加载
 *    - 这是整个应用的启动点
 *
 * 5. 异步加载:
 *    - s.O 用于处理异步 chunk 加载
 *    - 支持代码分割和懒加载
 *
 * 应用启动流程:
 *
 * 1. 初始化 chunk 状态表
 * 2. 设置 chunk 状态检查函数
 * 3. 处理已存在的 chunk 队列
 * 4. 重写全局 chunk 加载器的 push 方法
 * 5. 加载 chunk 504
 * 6. 执行模块 3461 (App.vue)
 * 7. Vue 应用启动并挂载到 #app
 *
 * 模块依赖关系:
 *
 * webpack-bootstrap.js
 * ├── webpack-runtime.js (s 函数)
 * ├── webpack-chunk-loader.js (s.O 函数)
 * └── 模块 3461 (App.vue)
 *     ├── main.js
 *     └── TowerDefense.vue
 *         └── Game.js
 */

export default s;
