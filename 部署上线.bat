@echo off
cd /d "%~dp0"

echo 正在部署，请勿关闭此窗口...
echo.

npx --yes surge . --domain learning-punch.surge.sh > deploy_log.txt 2>&1

echo.
echo ══════════════════════════════════
type deploy_log.txt
echo ══════════════════════════════════
echo.
echo 如果上面没有绿色网址，说明部署失败。
echo 错误日志已保存到 deploy_log.txt
echo 把上面这段文字截图给我看。
echo.
pause
