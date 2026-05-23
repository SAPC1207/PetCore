@echo off
start "Backend"  "D:\USER\Desktop\petcore-backend\backend.bat"
timeout /t 12 /nobreak
start "Frontend" "D:\USER\Desktop\petcore\frontend.bat"
timeout /t 10 /nobreak
start http://localhost:5173