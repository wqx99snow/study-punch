// timer.js — 倒计时管理器（墙钟修正 + 暂停）

var TimerManager = (function() {
    'use strict';

    var taskName = '';
    var totalSeconds = 0;
    var endTime = 0;          // 预计结束的 Date.now() 时间戳（毫秒）
    var pausedRemaining = 0;  // 暂停时剩余秒数
    var isPaused = false;
    var isRunning = false;
    var tickInterval = null;

    var onTickCb = null;
    var onCompleteCb = null;

    /** 开始倒计时 */
    function start(name, seconds, onTick, onComplete) {
        stop(); // 先停掉之前的
        taskName = name;
        totalSeconds = seconds;
        isPaused = false;
        isRunning = true;
        endTime = Date.now() + seconds * 1000;
        onTickCb = onTick || null;
        onCompleteCb = onComplete || null;

        tickInterval = setInterval(tick, 250); // 每 250ms 刷新，比每秒更流畅
    }

    function tick() {
        if (!isRunning) return;

        var remaining = getRemaining();
        if (remaining <= 0) {
            complete();
            return;
        }
        if (onTickCb) onTickCb(remaining);
    }

    /** 暂停 */
    function pause() {
        if (!isRunning || isPaused) return;
        isPaused = true;
        pausedRemaining = getRemaining();
        if (tickInterval) {
            clearInterval(tickInterval);
            tickInterval = null;
        }
    }

    /** 继续 */
    function resume() {
        if (!isRunning || !isPaused) return;
        isPaused = false;
        endTime = Date.now() + pausedRemaining * 1000;
        if (onTickCb) onTickCb(pausedRemaining);
        tickInterval = setInterval(tick, 250);
    }

    /** 放弃 */
    function abandon() {
        stop();
    }

    function stop() {
        isRunning = false;
        isPaused = false;
        if (tickInterval) {
            clearInterval(tickInterval);
            tickInterval = null;
        }
    }

    /** 获取剩余秒数 */
    function getRemaining() {
        if (!isRunning) return 0;
        if (isPaused) return pausedRemaining;
        var ms = endTime - Date.now();
        return Math.max(0, Math.ceil(ms / 1000));
    }

    /** 格式化 HH:MM:SS */
    function formatTime(seconds) {
        var h = Math.floor(seconds / 3600);
        var m = Math.floor((seconds % 3600) / 60);
        var s = seconds % 60;
        return String(h).padStart(2, '0') + ':' +
               String(m).padStart(2, '0') + ':' +
               String(s).padStart(2, '0');
    }

    function complete() {
        stop();
        if (onCompleteCb) onCompleteCb(taskName);
    }

    function getTaskName() { return taskName; }
    function getIsRunning() { return isRunning; }
    function getIsPaused() { return isPaused; }

    return {
        start: start,
        pause: pause,
        resume: resume,
        abandon: abandon,
        getRemaining: getRemaining,
        formatTime: formatTime,
        getTaskName: getTaskName,
        getIsRunning: getIsRunning,
        getIsPaused: getIsPaused
    };
})();
