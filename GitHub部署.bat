@echo off
chcp 65001 >nul
title GitHub 一键部署

:: 先确保 gh CLI 在 PATH 中
set "PATH=%PATH%;%LOCALAPPDATA%\GitHubCLI\bin;%ProgramFiles%\GitHub CLI\"

echo.
echo ══════════════════════════════════════
echo   学习打卡 - 部署到互联网
echo ══════════════════════════════════════
echo.

:: 检查 git
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [错误] 找不到 Git，请确保已安装 Git
    pause
    exit /b 1
)

:: 检查 gh
gh --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [错误] 找不到 GitHub CLI
    echo 正在尝试安装...
    winget install --id GitHub.cli --accept-source-agreements --accept-package-agreements
    if %errorlevel% neq 0 (
        echo 安装失败，请手动下载：https://cli.github.com
        pause
        exit /b 1
    )
    echo 安装完成，请重新打开此脚本
    pause
    exit /b 0
)

echo [1/4] 正在登录 GitHub...
echo.
echo 接下来会跳转到浏览器，请授权登录。
echo 如果没自动打开浏览器，复制终端里出现的网址手动打开。
echo.
gh auth login --hostname github.com --git-protocol https --web

if %errorlevel% neq 0 (
    echo.
    echo [登录失败] 请尝试重新运行此脚本
    pause
    exit /b 1
)

echo.
echo [2/4] 登录成功！正在创建代码仓库...

:: 获取用户名
for /f "tokens=*" %%i in ('gh api user --jq ".login"') do set GH_USER=%%i
echo 你的 GitHub 用户名：%GH_USER%

:: 创建仓库
gh repo create study-punch --public --push --source "%CD%" --description "每日学习打卡App" 2>&1
if %errorlevel% neq 0 (
    echo.
    echo [警告] 仓库可能已存在，尝试直接推送...

    :: 如果创建失败，检查是否已有仓库
    gh repo view %GH_USER%/study-punch >nul 2>&1
    if %errorlevel% neq 0 (
        echo [错误] 无法创建仓库
        pause
        exit /b 1
    )
)

echo.
echo [3/4] 正在初始化并推送代码...

:: 初始化 git（如果还没有）
if not exist ".git" (
    git init
    git checkout -b main
    git add .
    git commit -m "学习打卡 App 初始版本"
)

:: 设置远程仓库
git remote remove origin 2>nul
git remote add origin https://github.com/%GH_USER%/study-punch.git

:: 推送
git push -u origin main 2>&1
if %errorlevel% neq 0 (
    :: 可能 main 分支名不对，试试 master
    git branch -M main
    git push -u origin main --force 2>&1
    if %errorlevel% neq 0 (
        echo [错误] 推送失败
        pause
        exit /b 1
    )
)

echo.
echo [4/4] 正在开启 GitHub Pages...

:: 启用 GitHub Pages
gh api repos/%GH_USER%/study-punch/pages --method POST -f "source[branch]"="main" -f "source[path]"="/" >nul 2>&1
if %errorlevel% neq 0 (
    :: 可能已经开启过
    echo Pages 可能已经开启，跳过...
)

echo.
echo ══════════════════════════════════════
echo   部署完成！
echo.
echo   你的网站地址：
echo   https://%GH_USER%.github.io/study-punch/
echo.
echo   请在 iPhone Safari 中打开上面的网址
echo   然后点"分享" → "添加到主屏幕"
echo ══════════════════════════════════════
echo.
pause
