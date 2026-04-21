/**
 * 事件总线类
 * 实现发布订阅模式（观察者模式），用于组件间解耦通信
 * 支持事件注册、注销、触发、一次性监听和批量清理
 *
 * 逆向前原代码逻辑命名或类命名: `class l` (模块 8111)
 */

export default class EventBus {
  constructor() {
    /**
     * 事件监听器映射表
     * key: 事件名称
     * value: 回调函数数组
     * @type {Object.<string, Function[]>}
     * @private
     */
    this._listeners = {};
  }

  /**
   * 订阅事件
   * 当事件被触发时，注册的回调函数将被调用
   * @param {string} eventName - 事件名称
   * @param {Function} callback - 事件回调函数
   * @returns {Function} 取消订阅的函数，调用此函数可移除该监听器
   *
   * @example
   * const bus = new EventBus();
   * const unsubscribe = bus.on('game:start', (data) => {
   *   console.log('游戏开始', data);
   * });
   * // 稍后取消订阅
   * unsubscribe();
   */
  on(eventName, callback) {
    // 如果该事件还没有监听器数组，则创建一个空数组
    this._listeners[eventName] ||= [];

    // 将回调函数添加到监听器数组中
    this._listeners[eventName].push(callback);

    // 返回一个取消订阅的函数
    return () => this.off(eventName, callback);
  }

  /**
   * 取消订阅事件
   * 从指定事件的监听器数组中移除指定的回调函数
   * @param {string} eventName - 事件名称
   * @param {Function} callback - 要移除的回调函数
   *
   * @example
   * bus.off('game:start', myCallback);
   */
  off(eventName, callback) {
    // 如果该事件存在监听器数组，则过滤掉指定的回调函数
    this._listeners[eventName] &&= this._listeners[eventName].filter(
      (listener) => listener !== callback
    );
  }

  /**
   * 触发事件
   * 调用所有订阅了该事件的回调函数，并传递参数
   * 如果回调函数抛出错误，会捕获并打印到控制台，不影响其他监听器执行
   * @param {string} eventName - 事件名称
   * @param {...*} args - 传递给回调函数的参数
   *
   * @example
   * bus.emit('game:start', { level: 1, difficulty: 'normal' });
   */
  emit(eventName, ...args) {
    // 如果该事件有监听器，则依次调用
    if (this._listeners[eventName]) {
      this._listeners[eventName].forEach((callback) => {
        try {
          // 调用回调函数并传递参数
          callback(...args);
        } catch (error) {
          // 捕获回调函数中的错误，避免影响其他监听器
          console.error(`EventBus error on "${eventName}":`, error);
        }
      });
    }
  }

  /**
   * 一次性订阅事件
   * 回调函数只会被调用一次，之后自动移除监听器
   * @param {string} eventName - 事件名称
   * @param {Function} callback - 事件回调函数
   * @returns {Function} 取消订阅的函数
   *
   * @example
   * bus.once('game:over', (result) => {
   *   console.log('游戏结束', result);
   *   // 此监听器只会被调用一次
   * });
   */
  once(eventName, callback) {
    // 创建一个包装函数
    const wrapper = (...args) => {
      // 先移除监听器
      this.off(eventName, wrapper);
      // 再调用原始回调
      callback(...args);
    };

    // 注册包装函数
    this.on(eventName, wrapper);

    // 返回取消订阅的函数
    return () => this.off(eventName, wrapper);
  }

  /**
   * 清空所有事件监听器
   * 移除所有事件的所有监听器，通常用于重置游戏状态
   *
   * @example
   * bus.clear(); // 清理所有监听器
   */
  clear() {
    this._listeners = {};
  }
}
