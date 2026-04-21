/**
 * Webpack runtime utility functions
 *
 * Basic utility function collection for the Webpack module system
 * - s.n: Get namespace default export
 * - s.d: Define module export properties
 * - s.g: Get global object (globalThis/window)
 * - s.o: Object.prototype.hasOwnProperty wrapper
 * - s.r: Mark module as ES6 module
 *
 * These utility functions are the foundation of the Webpack module system, used for handling module exports and ES6 compatibility
 *
 * Original code logic or class name before decompilation: Various s.xxx functions (webcrack.js line 4480-4535)
 */

import s from './webpack-runtime.js';

/**
 * Get namespace default export
 *
 * Used for handling interoperability between CommonJS and ES6 modules
 * If module is an ES6 module (__esModule: true), returns its default export
 * Otherwise returns the module itself
 *
 * @param {*} e - Module object
 * @returns {Function} Returns the default export function
 *
 * Original code logic or class name before decompilation: `s.n = function(e)` (webcrack.js line 4481-4491)
 */
s.n = function (e) {
  var t = e && e.__esModule ? function () {
    return e.default;
  } : function () {
    return e;
  };

  // Define getter property 'a'
  s.d(t, {
    a: t
  });

  return t;
};

/**
 * Define module export properties
 *
 * Uses Object.defineProperty to define export properties on module objects
 * Supports lazy loading (getter functions)
 *
 * @param {Object} e - Target object (usually module.exports)
 * @param {Object} t - Property definition object { property name: getter function }
 *
 * Original code logic or class name before decompilation: `s.d = function(e, t)` (webcrack.js line 4493-4503)
 */
s.d = function (e, t) {
  for (var i in t) {
    // Check if source object has the property
    if (s.o(t, i) && !s.o(e, i)) {
      // Define enumerable getter property
      Object.defineProperty(e, i, {
        enumerable: true,
        get: t[i]
      });
    }
  }
};

/**
 * Get global object
 *
 * Cross-environment global object retrieval, supporting:
 * - globalThis (ES2020+)
 * - this or new Function('return this')() (strict mode)
 * - window (browser environment)
 *
 * @returns {Object} Global object
 *
 * Original code logic or class name before decompilation: `s.g = function()` (webcrack.js line 4505-4517)
 */
s.g = function () {
  // Prefer globalThis (ES2020 standard)
  if (typeof globalThis === 'object') {
    return globalThis;
  }

  try {
    // Try to get via this or new Function
    return this || new Function('return this')();
  } catch (e) {
    // On error, fall back to window (browser environment)
    if (typeof window === 'object') {
      return window;
    }
  }
}();

/**
 * Object.prototype.hasOwnProperty wrapper
 *
 * Safely checks if an object has a specified property
 * Avoids prototype chain pollution issues
 *
 * @param {Object} e - Object
 * @param {string} t - Property name
 * @returns {boolean} Whether the object has the property
 *
 * Original code logic or class name before decompilation: `s.o = function(e, t)` (webcrack.js line 4519-4522)
 */
s.o = function (e, t) {
  return Object.prototype.hasOwnProperty.call(e, t);
};

/**
 * Mark module as ES6 module
 *
 * Adds ES6 module markers to module objects
 * - Symbol.toStringTag: Set to "Module"
 * - __esModule: Set to true (for CommonJS interoperability)
 *
 * @param {Object} e - Module object (usually module.exports)
 *
 * Original code logic or class name before decompilation: `s.r = function(e)` (webcrack.js line 4524-4534)
 */
s.r = function (e) {
  // Set Symbol.toStringTag (if supported)
  if (typeof Symbol !== 'undefined' && Symbol.toStringTag) {
    Object.defineProperty(e, Symbol.toStringTag, {
      value: 'Module'
    });
  }

  // Mark as ES6 module
  Object.defineProperty(e, '__esModule', {
    value: true
  });
};

/**
 * Usage notes:
 *
 * 1. s.n - Default export handling:
 *    - Used for handling ES6 module default exports
 *    - Compatible with CommonJS module.exports
 *
 * 2. s.d - Define export properties:
 *    - Supports lazy loading exports
 *    - Ensures properties are enumerable
 *
 * 3. s.g - Global object:
 *    - Cross-platform compatibility
 *    - Supports multiple JavaScript environments
 *
 * 4. s.o - Safe property check:
 *    - Avoids hasOwnProperty being overridden
 *    - Safe prototype chain checking
 *
 * 5. s.r - ES6 module marking:
 *    - Used for module system interoperability
 *    - Helps distinguish between ES6 and CommonJS modules
 *
 * Typical usage:
 *
 * // Define ES6 module
 * s.r(exports);
 *
 * // Define lazy loading export
 * s.d(exports, {
 *   foo: () => require('./foo').default
 * });
 *
 * // Get default export
 * var ns = s.n(require('./module'));
 * var foo = ns.a;
 */

export default s;
