/**
 * Webpack module loader (require function)
 *
 * This is the core module loading function of the Webpack runtime
 * - Implements module caching mechanism
 * - Module initialization
 * - Dependency resolution and execution
 * - Module export return
 *
 * This is the core of the Webpack module system, responsible for dynamically loading and executing modules
 *
 * Original code logic or class name before decompilation: `function s(i)` (webcrack.js line 4429-4439)
 */

// Module cache object
// Stores loaded modules to avoid duplicate loading and execution
var t = {};

/**
 * Webpack require function
 * @param {number} i - Module ID
 * @returns {*} Module exports object
 */
function s(i) {
  // Check module cache
  var n = t[i];
  if (n !== undefined) {
    return n.exports;
  }

  // Create new module object
  var o = t[i] = {
    exports: {}
  };

  // Execute module function
  // e[i] is the module function in the module registry
  e[i].call(o.exports, o, o.exports, s);

  // Return module exports
  return o.exports;
}

// Module registry
// s.m points to the object containing all module definitions
s.m = e;

/**
 * Module cache object
 * @type {Object}
 * @property {number} key - Module ID
 * @property {Object} value - Module object { exports: {} }
 */
s.c = t;

// Export require function
export default s;

/**
 * Usage notes:
 *
 * 1. Module caching mechanism:
 *    - Each module is executed on first load
 *    - Execution results are cached in t[i]
 *    - Subsequent require calls return cached results directly
 *
 * 2. Module execution flow:
 *    - Check cache -> Create module object -> Execute module -> Return exports
 *
 * 3. Module function signature:
 *    function(module, exports, require) {
 *      // Module code
 *      // module.exports = ... or exports.xxx = ...
 *    }
 *
 * 4. Dependency injection:
 *    - module: Current module object { exports: {} }
 *    - exports: Reference to module.exports
 *    - require: The s function itself, used to load dependency modules
 */
