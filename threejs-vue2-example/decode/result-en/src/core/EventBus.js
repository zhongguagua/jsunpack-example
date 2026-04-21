/**
 * Event Bus class
 * Implements the publish-subscribe pattern (observer pattern) for decoupled communication between components
 * Supports event registration, unregistration, triggering, one-time listening, and batch cleanup
 *
 * Original code logic or class name before decompilation: `class l` (module 8111)
 */

export default class EventBus {
  constructor() {
    /**
     * Event listener map
     * key: event name
     * value: callback function array
     * @type {Object.<string, Function[]>}
     * @private
     */
    this._listeners = {};
  }

  /**
   * Subscribe to an event
   * When the event is triggered, the registered callback function will be invoked
   * @param {string} eventName - Event name
   * @param {Function} callback - Event callback function
   * @returns {Function} Unsubscribe function, calling this will remove the listener
   *
   * @example
   * const bus = new EventBus();
   * const unsubscribe = bus.on('game:start', (data) => {
   *   console.log('Game started', data);
   * });
   * // Unsubscribe later
   * unsubscribe();
   */
  on(eventName, callback) {
    // If this event doesn't have a listener array yet, create an empty one
    this._listeners[eventName] ||= [];

    // Add the callback function to the listener array
    this._listeners[eventName].push(callback);

    // Return an unsubscribe function
    return () => this.off(eventName, callback);
  }

  /**
   * Unsubscribe from an event
   * Remove the specified callback function from the event's listener array
   * @param {string} eventName - Event name
   * @param {Function} callback - The callback function to remove
   *
   * @example
   * bus.off('game:start', myCallback);
   */
  off(eventName, callback) {
    // If the event has a listener array, filter out the specified callback
    this._listeners[eventName] &&= this._listeners[eventName].filter(
      (listener) => listener !== callback
    );
  }

  /**
   * Trigger an event
   * Call all callback functions subscribed to this event and pass arguments
   * If a callback throws an error, it will be caught and logged without affecting other listeners
   * @param {string} eventName - Event name
   * @param {...*} args - Arguments to pass to the callback functions
   *
   * @example
   * bus.emit('game:start', { level: 1, difficulty: 'normal' });
   */
  emit(eventName, ...args) {
    // If the event has listeners, invoke them sequentially
    if (this._listeners[eventName]) {
      this._listeners[eventName].forEach((callback) => {
        try {
          // Invoke the callback function and pass arguments
          callback(...args);
        } catch (error) {
          // Catch errors in callback to avoid affecting other listeners
          console.error(`EventBus error on "${eventName}":`, error);
        }
      });
    }
  }

  /**
   * Subscribe to an event once
   * The callback will only be invoked once, then the listener is automatically removed
   * @param {string} eventName - Event name
   * @param {Function} callback - Event callback function
   * @returns {Function} Unsubscribe function
   *
   * @example
   * bus.once('game:over', (result) => {
   *   console.log('Game over', result);
   *   // This listener will only be invoked once
   * });
   */
  once(eventName, callback) {
    // Create a wrapper function
    const wrapper = (...args) => {
      // First remove the listener
      this.off(eventName, wrapper);
      // Then call the original callback
      callback(...args);
    };

    // Register the wrapper function
    this.on(eventName, wrapper);

    // Return an unsubscribe function
    return () => this.off(eventName, wrapper);
  }

  /**
   * Clear all event listeners
   * Remove all listeners for all events, typically used to reset game state
   *
   * @example
   * bus.clear(); // Clear all listeners
   */
  clear() {
    this._listeners = {};
  }
}
