/**
 * Webpack 运行时工具函数集
 *
 * Webpack 模块系统的基础工具函数集合
 * - s.n: 获取 namespace 默认导出
 * - s.d: 定义模块导出属性
 * - s.g: 获取全局对象 (globalThis/window)
 * - s.o: Object.prototype.hasOwnProperty 包装
 * - s.r: 标记模块为 ES6 模块
 *
 * 这些工具函数是 Webpack 模块系统的基础,用于处理模块导出和 ES6 兼容性
 *
 * 逆向前原代码逻辑命名或类命名: 各种 s.xxx 函数 (webcrack.js 行 4480-4535)
 */

import s from './webpack-runtime.js';

/**
 * 获取 namespace 默认导出
 *
 * 用于处理 CommonJS 和 ES6 模块的互操作性
 * 如果模块是 ES6 模块 (__esModule: true),返回其默认导出
 * 否则返回模块本身
 *
 * @param {*} e - 模块对象
 * @returns {Function} 返回默认导出的函数
 *
 * 逆向前原代码逻辑命名或类命名: `s.n = function(e)` (webcrack.js 行 4481-4491)
 */
s.n = function (e) {
  var t = e && e.__esModule ? function () {
    return e.default;
  } : function () {
    return e;
  };

  // 定义 getter 属性 'a'
  s.d(t, {
    a: t
  });

  return t;
};

/**
 * 定义模块导出属性
 *
 * 使用 Object.defineProperty 为模块对象定义导出属性
 * 支持懒加载 (getter 函数)
 *
 * @param {Object} e - 目标对象 (通常是 module.exports)
 * @param {Object} t - 属性定义对象 { 属性名: getter 函数 }
 *
 * 逆向前原代码逻辑命名或类命名: `s.d = function(e, t)` (webcrack.js 行 4493-4503)
 */
s.d = function (e, t) {
  for (var i in t) {
    // 检查源对象是否有该属性
    if (s.o(t, i) && !s.o(e, i)) {
      // 定义可枚举的 getter 属性
      Object.defineProperty(e, i, {
        enumerable: true,
        get: t[i]
      });
    }
  }
};

/**
 * 获取全局对象
 *
 * 跨环境获取全局对象,支持:
 * - globalThis (ES2020+)
 * - this 或 new Function('return this')() (严格模式)
 * - window (浏览器环境)
 *
 * @returns {Object} 全局对象
 *
 * 逆向前原代码逻辑命名或类命名: `s.g = function()` (webcrack.js 行 4505-4517)
 */
s.g = function () {
  // 优先使用 globalThis (ES2020 标准)
  if (typeof globalThis === 'object') {
    return globalThis;
  }

  try {
    // 尝试通过 this 或 new Function 获取
    return this || new Function('return this')();
  } catch (e) {
    // 如果出错,回退到 window (浏览器环境)
    if (typeof window === 'object') {
      return window;
    }
  }
}();

/**
 * Object.prototype.hasOwnProperty 包装
 *
 * 安全地检查对象是否拥有指定属性
 * 避免原型链污染问题
 *
 * @param {Object} e - 对象
 * @param {string} t - 属性名
 * @returns {boolean} 是否拥有该属性
 *
 * 逆向前原代码逻辑命名或类命名: `s.o = function(e, t)` (webcrack.js 行 4519-4522)
 */
s.o = function (e, t) {
  return Object.prototype.hasOwnProperty.call(e, t);
};

/**
 * 标记模块为 ES6 模块
 *
 * 为模块对象添加 ES6 模块标记
 * - Symbol.toStringTag: 设置为 "Module"
 * - __esModule: 设置为 true (用于 CommonJS 互操作)
 *
 * @param {Object} e - 模块对象 (通常是 module.exports)
 *
 * 逆向前原代码逻辑命名或类命名: `s.r = function(e)` (webcrack.js 行 4524-4534)
 */
s.r = function (e) {
  // 设置 Symbol.toStringTag (如果支持)
  if (typeof Symbol !== 'undefined' && Symbol.toStringTag) {
    Object.defineProperty(e, Symbol.toStringTag, {
      value: 'Module'
    });
  }

  // 标记为 ES6 模块
  Object.defineProperty(e, '__esModule', {
    value: true
  });
};

/**
 * 使用说明:
 *
 * 1. s.n - 默认导出处理:
 *    - 用于处理 ES6 模块的默认导出
 *    - 兼容 CommonJS 的 module.exports
 *
 * 2. s.d - 定义导出属性:
 *    - 支持懒加载导出
 *    - 确保属性可枚举
 *
 * 3. s.g - 全局对象:
 *    - 跨平台兼容性
 *    - 支持多种 JavaScript 环境
 *
 * 4. s.o - 安全属性检查:
 *    - 避免 hasOwnProperty 被覆盖的问题
 *    - 安全的原型链检查
 *
 * 5. s.r - ES6 模块标记:
 *    - 用于模块系统的互操作性
 *    - 帮助区分 ES6 和 CommonJS 模块
 *
 * 典型用法:
 *
 * // 定义 ES6 模块
 * s.r(exports);
 *
 * // 定义懒加载导出
 * s.d(exports, {
 *   foo: () => require('./foo').default
 * });
 *
 * // 获取默认导出
 * var ns = s.n(require('./module'));
 * var foo = ns.a;
 */

export default s;
