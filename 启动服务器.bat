@echo off
chcp 65001 >nul
title 学习打卡 - 服务器
echo.
echo ════════════════════════════
echo   学习打卡服务器启动中...
echo ════════════════════════════
echo.
echo 启动后请不要关闭这个窗口！
echo 然后在 iPhone Safari 打开：
echo.
echo   http://10.2.32.72:3000
echo.
echo ════════════════════════════
echo.
npx --yes serve -l 3000 "%~dp0."
pause
