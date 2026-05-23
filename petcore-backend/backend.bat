@echo off
cd /d "D:\USER\Desktop\petcore-backend"
docker-compose up -d postgres
timeout /t 8 /nobreak
node src/server.js