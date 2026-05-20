@echo off
netsh advfirewall firewall add rule name="学习打卡开发服务器" dir=in action=allow protocol=TCP localport=3000
echo.
echo 防火墙已放行端口 3000，现在可以用 iPhone 访问了！
echo 按任意键关闭...
pause >nul
