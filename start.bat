@echo off
REM Skrypt startowy dla Windows - uruchamia lokalny serwer i otwiera przegladarke
cd /d "%~dp0"

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo Nie znaleziono Node.js. Zainstaluj go z https://nodejs.org/ i sprobuj ponownie.
    pause
    exit /b 1
)

start "" node server.js
timeout /t 1 /nobreak >nul
start "" http://localhost:8080
