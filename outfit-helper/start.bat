@echo off
chcp 65001 >nul
title 衣酱 · 今日穿搭助手
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo [提示] 电脑上还没有 Node.js，请先到 https://nodejs.org/ 安装（选 LTS 版本）。
  pause
  exit /b 1
)
node server.js
pause
