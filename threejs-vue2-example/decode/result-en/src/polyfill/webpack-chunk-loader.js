/**
 * Webpack async chunk loader
 *
 * Implements Webpack's code splitting and on-demand loading functionality
 * - Async chunk loading main function s.O
 * - Chunk loading state check s.O.j
 * - Dependency queue management
 * - Chunk loading priority handling
 *
 * Contains complex dependency checking and loading scheduling logic, supports code splitting and lazy loading
 *
 * Original code logic or class name before decompilation: `s.O = function(t, i, n, o)` (webcrack.js line 4441-4479)
 */

import s from './webpack-runtime.js';

// Dependency queue
// Stores pending chunks and their dependency relationships
// Format: [dependency module array, callback function, priority]
var e = [];

/**
 * Async chunk loading main function
 *
 * @param {Function} t - Return value accumulator (optional)
 * @param {Array} i - Dependency module ID array
 * @param {Function} n - Chunk load complete callback
 * @param {number} o - Priority (lower number means higher priority)
 * @returns {*} Accumulator value or callback return value
 */
s.O = function (t, i, n, o) {
  // If no dependencies specified, process queue immediately
  if (!i) {
    var a = Infinity;

    // Iterate through all pending chunks
    for (var c = 0; c < e.length; c++) {
      i = e[c][0];  // Dependency array
      n = e[c][1];  // Callback function
      o = e[c][2];  // Priority
      var r = true;

      // Check if all dependencies are loaded
      for (var h = 0; h < i.length; h++) {
        // Check if dependency satisfies loading conditions
        // - Must satisfy priority condition (o & false || a >= o)
        // - All s.O check functions must return true
        if ((o & false || a >= o) && Object.keys(s.O).every(function (e) {
          return s.O[e](i[h]);
        })) {
          // Dependency loaded, remove from array
          i.splice(h--, 1);
        } else {
          // Dependency not satisfied, mark as incomplete
          r = false;
          if (o < a) {
            a = o;  // Update highest priority
          }
        }
      }

      // If all dependencies are loaded
      if (r) {
        // Remove from queue
        e.splice(c--, 1);

        // Execute callback function
        var l = n();
        if (l !== undefined) {
          t = l;  // Update accumulator
        }
      }
    }

    return t;
  }

  // Set default priority
  o = o || 0;

  // Insert into queue by priority (maintain priority order)
  for (var c = e.length; c > 0 && e[c - 1][2] > o; c--) {
    e[c] = e[c - 1];
  }
  e[c] = [i, n, o];
};

/**
 * Usage notes:
 *
 * 1. Dependency queue management:
 *    - e array stores pending chunks sorted by priority
 *    - Each element contains: [dependency array, callback function, priority]
 *
 * 2. Loading priority:
 *    - Lower priority number means higher priority
 *    - Higher priority chunks are processed first
 *
 * 3. Dependency checking:
 *    - Iterates through all dependency modules
 *    - Uses Object.keys(s.O).every() to check if dependencies are loaded
 *    - Callback is only executed when all dependencies are satisfied
 *
 * 4. Queue processing:
 *    - If no dependencies specified (i is empty), process entire queue immediately
 *    - If dependencies exist, insert into queue for later processing
 *
 * 5. Callback execution:
 *    - Executes callback when all dependencies are loaded
 *    - Callback return value can update the accumulator
 *
 * Typical usage:
 *
 * // Load chunk 504, then execute module 3461
 * s.O(undefined, [504], function() {
 *   return s(3461);
 * });
 */

export default s.O;
