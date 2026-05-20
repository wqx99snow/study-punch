// storage.js — 使用 localStorage 管理打卡记录

var Storage = (function() {
    'use strict';

    var KEY = 'studypunch_records';

    function getTodayKey() {
        var d = new Date();
        var yyyy = d.getFullYear();
        var mm = String(d.getMonth() + 1).padStart(2, '0');
        var dd = String(d.getDate()).padStart(2, '0');
        return yyyy + '-' + mm + '-' + dd;
    }

    function loadRecords() {
        try {
            return JSON.parse(localStorage.getItem(KEY)) || {};
        } catch (e) {
            return {};
        }
    }

    function saveRecords(records) {
        localStorage.setItem(KEY, JSON.stringify(records));
    }

    function getTodayRecord() {
        var records = loadRecords();
        var today = getTodayKey();
        return records[today] || { english: false, reading: false, study: false };
    }

    /** 标记某个固定任务完成 */
    function markCompleted(taskKey) {
        var records = loadRecords();
        var today = getTodayKey();
        if (!records[today]) {
            records[today] = { english: false, reading: false, study: false };
        }
        records[today][taskKey] = true;
        saveRecords(records);
    }

    /** 今日已完成固定任务数 */
    function getCompletedCount() {
        var r = getTodayRecord();
        return (r.english ? 1 : 0) + (r.reading ? 1 : 0) + (r.study ? 1 : 0);
    }

    /** 某项任务是否已完成 */
    function isTaskCompleted(taskKey) {
        return getTodayRecord()[taskKey] === true;
    }

    /** 计算连续打卡天数（包含今天） */
    function calcStreak() {
        var records = loadRecords();
        var today = getTodayKey();
        var streak = 0;
        var d = new Date();

        while (true) {
            var yyyy = d.getFullYear();
            var mm = String(d.getMonth() + 1).padStart(2, '0');
            var dd = String(d.getDate()).padStart(2, '0');
            var key = yyyy + '-' + mm + '-' + dd;
            var r = records[key];

            if (!r || !(r.english && r.reading && r.study)) {
                break;
            }
            streak++;
            d.setDate(d.getDate() - 1);
        }
        return streak;
    }

    /** 历史最长连续天数 */
    function calcMaxStreak() {
        var records = loadRecords();
        var keys = Object.keys(records).sort();
        if (keys.length === 0) return 0;

        var max = 0;
        var cur = 0;

        for (var i = 0; i < keys.length; i++) {
            var r = records[keys[i]];
            var full = r.english && r.reading && r.study;
            if (!full) {
                cur = 0;
                continue;
            }
            if (i > 0) {
                var prev = new Date(keys[i - 1]);
                var now = new Date(keys[i]);
                var diff = (now - prev) / (1000 * 60 * 60 * 24);
                if (Math.round(diff) === 1) {
                    cur++;
                } else {
                    cur = 1;
                }
            } else {
                cur = 1;
            }
            if (cur > max) max = cur;
        }
        return max;
    }

    return {
        getTodayKey: getTodayKey,
        loadRecords: loadRecords,
        getTodayRecord: getTodayRecord,
        markCompleted: markCompleted,
        getCompletedCount: getCompletedCount,
        isTaskCompleted: isTaskCompleted,
        calcStreak: calcStreak,
        calcMaxStreak: calcMaxStreak
    };
})();
