@echo off
REM TheLedgerBook — Windows Install & Start
cd /d "%~dp0\.."

echo.
echo   TheLedgerBook — Local Hyperliquid Trade Analytics
echo   ==================================================
echo.

REM Check Node.js
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed.
    echo Install from: https://nodejs.org/
    pause
    exit /b 1
)

echo [*] Installing dependencies...
call npm install

echo.
echo   Setup complete.
echo.
echo   Start the app:
echo     npm run dev
echo.
echo   Or start with LAN access:
echo     npm run dev:host
echo.
echo   For Ollama AI coaching (optional):
echo     ollama serve
echo     ollama pull llama3
echo.
echo   Import your Hyperliquid CSV under Settings.
echo.
pause
