/**
 * Webpack 异步 Chunk 加载器
 *
 * 实现 Webpack 的代码分割和按需加载功能
 * - 异步 chunk 加载主函数 s.O
 * - chunk 加载状态检查 s.O.j
 * - 依赖队列管理
 * - chunk 加载优先级处理
 *
 * 包含复杂的依赖检查和加载调度逻辑,支持代码分割和懒加载
 *
 * 逆向前原代码逻辑命名或类命名: `s.O = function(t, i, n, o)` (webcrack.js 行 4441-4479)
 */

import s from './webpack-runtime.js';

// 依赖队列
// 存储待加载的 chunk 及其依赖关系
// 格式: [依赖模块数组, 回调函数, 优先级]
var e = [];

/**
 * 异步 chunk 加载主函数
 *
 * @param {Function} t - 返回值累加器 (可选)
 * @param {Array} i - 依赖模块 ID 数组
 * @param {Function} n - chunk 加载完成回调
 * @param {number} o - 优先级 (数字越小优先级越高)
 * @returns {*} 累加器的值或回调的返回值
 */
s.O = function (t, i, n, o) {
  // 如果没有指定依赖,立即处理队列
  if (!i) {
    var a = Infinity;

    // 遍历所有待处理的 chunk
    for (var c = 0; c < e.length; c++) {
      i = e[c][0];  // 依赖数组
      n = e[c][1];  // 回调函数
      o = e[c][2];  // 优先级
      var r = true;

      // 检查所有依赖是否都已加载
      for (var h = 0; h < i.length; h++) {
        // 检查依赖是否满足加载条件
        // - 必须满足优先级条件 (o & false || a >= o)
        // - 所有 s.O 的检查函数都必须返回 true
        if ((o & false || a >= o) && Object.keys(s.O).every(function (e) {
          return s.O[e](i[h]);
        })) {
          // 依赖已加载,从数组中移除
          i.splice(h--, 1);
        } else {
          // 依赖未满足,标记为未完成
          r = false;
          if (o < a) {
            a = o;  // 更新最高优先级
          }
        }
      }

      // 如果所有依赖都已加载
      if (r) {
        // 从队列中移除
        e.splice(c--, 1);

        // 执行回调函数
        var l = n();
        if (l !== undefined) {
          t = l;  // 更新累加器
        }
      }
    }

    return t;
  }

  // 设置默认优先级
  o = o || 0;

  // 根据优先级插入队列 (保持优先级顺序)
  for (var c = e.length; c > 0 && e[c - 1][2] > o; c--) {
    e[c] = e[c - 1];
  }
  e[c] = [i, n, o];
};

/**
 * 使用说明:
 *
 * 1. 依赖队列管理:
 *    - e 数组按优先级排序存储待加载的 chunk
 *    - 每个元素包含: [依赖数组, 回调函数, 优先级]
 *
 * 2. 加载优先级:
 *    - 优先级数字越小,优先级越高
 *    - 高优先级的 chunk 会优先处理
 *
 * 3. 依赖检查:
 *    - 遍历所有依赖模块
 *    - 使用 Object.keys(s.O).every() 检查依赖是否已加载
 *    - 只有所有依赖都满足时才执行回调
 *
 * 4. 队列处理:
 *    - 如果没有指定依赖 (i 为空),立即处理整个队列
 *    - 如果有依赖,插入队列等待后续处理
 *
 * 5. 回调执行:
 *    - 当所有依赖都加载完成后执行回调
 *    - 回调返回值可以更新累加器
 *
 * 典型用法:
 *
 * // 加载 chunk 504,然后执行模块 3461
 * s.O(undefined, [504], function() {
 *   return s(3461);
 * });
 */

export default s.O;
