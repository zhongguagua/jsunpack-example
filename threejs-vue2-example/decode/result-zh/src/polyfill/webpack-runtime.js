/**
 * Webpack 模块加载器 (require 函数)
 *
 * 这是 Webpack 运行时的核心模块加载函数
 * - 实现模块缓存机制
 * - 模块初始化
 * - 依赖解析和执行
 * - 模块导出返回
 *
 * 这是 Webpack 模块系统的核心,负责动态加载和执行模块
 *
 * 逆向前原代码逻辑命名或类命名: `function s(i)` (webcrack.js 行 4429-4439)
 */

// 模块缓存对象
// 用于存储已加载的模块,避免重复加载和执行
var t = {};

/**
 * Webpack require 函数
 * @param {number} i - 模块 ID
 * @returns {*} 模块的导出对象
 */
function s(i) {
  // 检查模块缓存
  var n = t[i];
  if (n !== undefined) {
    return n.exports;
  }

  // 创建新的模块对象
  var o = t[i] = {
    exports: {}
  };

  // 执行模块函数
  // e[i] 是模块注册表中的模块函数
  e[i].call(o.exports, o, o.exports, s);

  // 返回模块导出
  return o.exports;
}

// 模块注册表
// s.m 指向包含所有模块定义的对象
s.m = e;

/**
 * 模块缓存对象
 * @type {Object}
 * @property {number} key - 模块 ID
 * @property {Object} value - 模块对象 { exports: {} }
 */
s.c = t;

// 导出 require 函数
export default s;

/**
 * 使用说明:
 *
 * 1. 模块缓存机制:
 *    - 每个模块首次加载时会被执行
 *    - 执行结果被缓存在 t[i] 中
 *    - 后续 require 调用直接返回缓存结果
 *
 * 2. 模块执行流程:
 *    - 检查缓存 → 创建模块对象 → 执行模块 → 返回导出
 *
 * 3. 模块函数签名:
 *    function(module, exports, require) {
 *      // 模块代码
 *      // module.exports = ... 或 exports.xxx = ...
 *    }
 *
 * 4. 依赖注入:
 *    - module: 当前模块对象 { exports: {} }
 *    - exports: module.exports 的引用
 *    - require: s 函数本身,用于加载依赖模块
 */
