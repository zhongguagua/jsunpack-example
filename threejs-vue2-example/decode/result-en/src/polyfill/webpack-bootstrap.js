/**
 * Webpack application startup entry
 *
 * Webpack application startup and initialization logic
 * - Set up chunk loading state table
 * - Initialize global webpackChunkdemo loader
 * - Process existing chunk queue
 * - Start main entry module (module 3461)
 *
 * This is the startup point for the entire Webpack application, responsible for initializing the module system and loading the entry module
 *
 * Original code logic or class name before decompilation: Various initialization logic (webcrack.js line 4536-4578)
 */

import s from './webpack-runtime.js';

/**
 * Chunk loading state table
 * Records the loading state of each chunk
 * - 0: Not loaded
 * - Other values: Loaded or loading
 *
 * @type {Object.<number, number>}
 */
var e = {
  524: 0  // chunk 524 loaded
};

/**
 * Chunk state check function
 * Checks if a specified chunk is loaded
 *
 * @param {number} t - chunk ID
 * @returns {boolean} Whether loaded (state 0 means loaded)
 *
 * Original code logic or class name before decompilation: `s.O.j = function(t)` (webcrack.js line 4540-4542)
 */
s.O.j = function (t) {
  return e[t] === 0;
};

/**
 * Chunk processing function
 * Handles chunk loading, dependency injection, and module registration
 *
 * @param {number} t - Placeholder parameter (unused)
 * @param {Array} i - Chunk data array
 *   - i[0]: Dependency chunk ID array
 *   - i[1]: Module registry object
 *   - i[2]: Optional callback function
 *
 * Original code logic or class name before decompilation: `function t(t, i)` (webcrack.js line 4543-4570)
 */
function t(t, i) {
  var n;        // Temporary variable
  var o;        // Temporary variable
  var a = i[0]; // Dependency chunk ID array
  var r = i[1]; // Module registry object
  var h = i[2]; // Optional callback function
  var l = 0;    // Counter

  // Check if there are unloaded dependencies
  if (a.some(function (t) {
    return e[t] !== 0;
  })) {
    // If there are unloaded dependencies
    // Iterate through module registry, register all modules
    for (n in r) {
      if (s.o(r, n)) {
        // Register module to webpack runtime
        s.m[n] = r[n];
      }
    }

    // If there is a callback function, execute it
    if (h) {
      var c = h(s);
    }
  }

  // Process dependency chunk queue
  for (t && t(i); l < a.length; l++) {
    o = a[l];

    // If chunk is loaded and has a callback
    if (s.o(e, o) && e[o]) {
      e[o][0]();  // Execute chunk callback
    }

    // Mark chunk as loaded
    e[o] = 0;
  }

  // Continue processing async chunk loading
  return s.O(c);
}

/**
 * Global chunk loader array
 * Stores all chunk data for webpackChunkdemo
 *
 * @type {Array}
 */
var i = self.webpackChunkdemo = self.webpackChunkdemo || [];

// Process existing chunk queue
// Some chunks may have been added to the queue before application startup
i.forEach(t.bind(null, 0));

// Override push method
// New chunks are automatically processed through the t function
i.push = t.bind(null, i.push.bind(i));

/**
 * Start main entry module
 *
 * Load chunk 504, then execute module 3461 (App module)
 * This is the startup point of the entire application
 *
 * Original code logic or class name before decompilation: `s(O(undefined, [504], ...))` (webcrack.js line 4575-4577)
 */
var i = s.O(undefined, [504], function () {
  return s(3461);  // Load and execute module 3461 (App.vue)
});

// Continue processing remaining async chunks
i = s.O(i);

/**
 * Usage notes:
 *
 * 1. Chunk loading state:
 *    - e object records the loading state of each chunk
 *    - 0 means loaded, other values mean unloaded or loading
 *
 * 2. Chunk processing flow:
 *    a. Check if all dependency chunks are loaded
 *    b. If there are unloaded dependencies, register modules to s.m
 *    c. Execute callback function (if any)
 *    d. Process dependency chunk queue
 *    e. Mark all dependencies as loaded
 *    f. Continue processing async chunks
 *
 * 3. Global Chunk Loader:
 *    - self.webpackChunkdemo is the global chunk queue
 *    - Existing chunks are processed immediately
 *    - New chunks are automatically processed via the overridden push method
 *
 * 4. Main entry module:
 *    - Module 3461 is the application's root module (App.vue)
 *    - Loaded via chunk 504
 *    - This is the startup point of the entire application
 *
 * 5. Async loading:
 *    - s.O is used to process async chunk loading
 *    - Supports code splitting and lazy loading
 *
 * Application startup flow:
 *
 * 1. Initialize chunk state table
 * 2. Set chunk state check function
 * 3. Process existing chunk queue
 * 4. Override global chunk loader push method
 * 5. Load chunk 504
 * 6. Execute module 3461 (App.vue)
 * 7. Vue application starts and mounts to #app
 *
 * Module dependency relationships:
 *
 * webpack-bootstrap.js
 * ├── webpack-runtime.js (s function)
 * ├── webpack-chunk-loader.js (s.O function)
 * └── Module 3461 (App.vue)
 *     ├── main.js
 *     └── TowerDefense.vue
 *         └── Game.js
 */

export default s;
