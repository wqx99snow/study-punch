// app.js — 主逻辑：UI 绑定、页面切换、事件处理

(function() {
    'use strict';

    // ===== DOM 元素 =====
    var homeScreen = document.getElementById('homeScreen');
    var countdownScreen = document.getElementById('countdownScreen');

    var dateText = document.getElementById('dateText');
    var segEnglish = document.getElementById('segEnglish');
    var segReading = document.getElementById('segReading');
    var segStudy = document.getElementById('segStudy');
    var progressLabel = document.getElementById('progressLabel');

    var statusEnglish = document.getElementById('statusEnglish');
    var statusReading = document.getElementById('statusReading');
    var statusStudy = document.getElementById('statusStudy');

    var streakDays = document.getElementById('streakDays');
    var maxStreak = document.getElementById('maxStreak');

    var tempTaskName = document.getElementById('tempTaskName');
    var tempHours = document.getElementById('tempHours');
    var tempMinutes = document.getElementById('tempMinutes');
    var btnTempStart = document.getElementById('btnTempStart');

    var countdownTaskName = document.getElementById('countdownTaskName');
    var countdownDisplay = document.getElementById('countdownDisplay');
    var quoteText = document.getElementById('quoteText');
    var btnPause = document.getElementById('btnPause');
    var btnAbandon = document.getElementById('btnAbandon');

    // ===== 固定任务配置 =====
    var FIXED_TASKS = {
        english: { name: '英语', seconds: 30 * 60 },
        reading: { name: '读书', seconds: 60 * 60 },
        study:   { name: '学习', seconds: 120 * 60 }
    };

    var currentTaskKey = null; // 当前正在倒计时的固定任务 key（或 null 表示临时任务）

    // ===== 音频初始化 =====
    var audioCtx = null;
    function initAudio() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
    }

    function playBeep() {
        if (!audioCtx) return;
        var now = audioCtx.currentTime;
        // 三声嘀嘀嘀
        for (var i = 0; i < 3; i++) {
            var osc = audioCtx.createOscillator();
            var gain = audioCtx.createGain();
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.frequency.value = 800;
            osc.type = 'square';
            gain.gain.setValueAtTime(0.3, now + i * 0.3);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.3 + 0.2);
            osc.start(now + i * 0.3);
            osc.stop(now + i * 0.3 + 0.2);
        }
    }

    // ===== 主页更新 =====
    function updateHome() {
        // 日期
        var d = new Date();
        var weekdays = ['日', '一', '二', '三', '四', '五', '六'];
        dateText.textContent =
            d.getFullYear() + '年' +
            (d.getMonth() + 1) + '月' +
            d.getDate() + '日 星期' + weekdays[d.getDay()];

        // 进度条 + 状态
        var count = Storage.getCompletedCount();
        segEnglish.className = 'progress-segment' + (Storage.isTaskCompleted('english') ? ' done' : '');
        segReading.className = 'progress-segment' + (Storage.isTaskCompleted('reading') ? ' done' : '');
        segStudy.className   = 'progress-segment' + (Storage.isTaskCompleted('study')   ? ' done' : '');
        progressLabel.textContent = '今日打卡 ' + count + '/3';

        // 任务状态文字
        updateStatusLabel('english', statusEnglish);
        updateStatusLabel('reading', statusReading);
        updateStatusLabel('study', statusStudy);

        // 禁用已完成的按钮
        document.querySelectorAll('.btn-start').forEach(function(btn) {
            var key = btn.getAttribute('data-task');
            btn.disabled = Storage.isTaskCompleted(key);
            btn.style.opacity = Storage.isTaskCompleted(key) ? '0.5' : '1';
        });

        // 统计
        streakDays.textContent = Storage.calcStreak();
        maxStreak.textContent = Storage.calcMaxStreak();
    }

    function updateStatusLabel(key, el) {
        if (Storage.isTaskCompleted(key)) {
            el.textContent = '已完成';
            el.className = 'task-status done';
        } else if (TimerManager.getIsRunning() && currentTaskKey === key) {
            el.textContent = '进行中';
            el.className = 'task-status in-progress';
        } else {
            el.textContent = '未开始';
            el.className = 'task-status';
        }
    }

    // ===== 开始倒计时 =====
    function startCountdown(taskKey, taskName, seconds) {
        initAudio();
        currentTaskKey = taskKey;
        countdownTaskName.textContent = taskName;

        // 切换到倒计时界面
        homeScreen.classList.add('hidden');
        countdownScreen.classList.remove('hidden');

        // 显示第一句
        quoteText.textContent = Quotes.getNext();
        var quoteInterval = setInterval(function() {
            quoteText.textContent = Quotes.getNext();
        }, 60000); // 每 60 秒换一句

        // 按钮状态
        btnPause.textContent = '暂停';
        btnPause.className = 'btn-pause';

        // 启动计时器
        TimerManager.start(taskName, seconds, function(remaining) {
            countdownDisplay.textContent = TimerManager.formatTime(remaining);
        }, function(name) {
            // 完成回调
            clearInterval(quoteInterval);
            playBeep();
            if (currentTaskKey && FIXED_TASKS[currentTaskKey]) {
                Storage.markCompleted(currentTaskKey);
            }
            setTimeout(function() {
                alert('太棒了！"' + name + '" 打卡完成！');
                goHome();
            }, 600);
        });

        // 初始化显示
        countdownDisplay.textContent = TimerManager.formatTime(seconds);

        // 保存 quoteInterval 以便清理
        countdownScreen._quoteInterval = quoteInterval;
    }

    function goHome() {
        // 清理倒计时状态
        if (countdownScreen._quoteInterval) {
            clearInterval(countdownScreen._quoteInterval);
            countdownScreen._quoteInterval = null;
        }
        TimerManager.abandon();
        currentTaskKey = null;
        homeScreen.classList.remove('hidden');
        countdownScreen.classList.add('hidden');
        updateHome();
    }

    // ===== 事件绑定 =====

    // 固定任务"开始"按钮
    document.querySelectorAll('.btn-start').forEach(function(btn) {
        btn.addEventListener('click', function() {
            initAudio(); // iOS 要求用户手势后才能播放声音
            var key = btn.getAttribute('data-task');
            var task = FIXED_TASKS[key];
            if (task) {
                startCountdown(key, task.name, task.seconds);
            }
        });
    });

    // 暂停 / 继续
    btnPause.addEventListener('click', function() {
        if (TimerManager.getIsPaused()) {
            TimerManager.resume();
            btnPause.textContent = '暂停';
            btnPause.className = 'btn-pause';
        } else {
            TimerManager.pause();
            btnPause.textContent = '继续';
            btnPause.className = 'btn-pause';
        }
    });

    // 放弃
    btnAbandon.addEventListener('click', function() {
        if (confirm('确定放弃本次打卡吗？计时将不会保存。')) {
            goHome();
        }
    });

    // 临时任务
    btnTempStart.addEventListener('click', function() {
        initAudio();
        var name = tempTaskName.value.trim();
        if (!name) {
            alert('请输入任务名称');
            return;
        }
        var h = parseInt(tempHours.value) || 0;
        var m = parseInt(tempMinutes.value) || 0;
        var total = h * 3600 + m * 60;
        if (total <= 0) {
            alert('请设置大于 0 分钟的时间');
            return;
        }
        tempTaskName.value = '';
        tempHours.value = '0';
        tempMinutes.value = '30';
        startCountdown(null, name, total); // null taskKey = 临时任务
    });

    // 页面可见性变化时，用墙钟修正显示
    document.addEventListener('visibilitychange', function() {
        if (!document.hidden && TimerManager.getIsRunning() && !TimerManager.getIsPaused()) {
            countdownDisplay.textContent = TimerManager.formatTime(TimerManager.getRemaining());
        }
    });

    // ===== 初始化 =====
    updateHome();

    // 注册 Service Worker
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js').catch(function() {
            // 静默失败，不阻塞
        });
    }
})();
