@echo off
REM TheLedgerBook — Local Startup Script (Windows)
REM Run this from the project root: scripts\start-theledgerbook.bat

cd /d "%~dp0\.."

echo.
echo   ╔══════════════════════════════════════╗
echo   ║       TheLedgerBook v1.0             ║
echo   ║  Hyperliquid Trade Analytics Terminal║
echo   ╚══════════════════════════════════════╝
echo.
echo   Your edge lives on your machine.
echo.

REM Check Node
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
  echo   ❌ Node.js is not installed. Install Node 18+ from https://nodejs.org
  pause
  exit /b 1
)

node --version
echo   ✓ Node found

REM Install deps if needed
if not exist "node_modules\" (
  echo   Installing dependencies...
  call npm install
) else (
  echo   ✓ Dependencies installed
)

REM Check for CSV
if exist "data\hyperliquid-trade-history.csv" (
  echo   ✓ Validated CSV found
) else (
  echo   ⚠ No CSV found at data\hyperliquid-trade-history.csv
)

echo.
echo   ─────────────────────────────────────────
echo   Starting TheLedgerBook...
echo.
echo   App:    http://localhost:5173
echo   Ollama: http://localhost:11434/api
echo.
echo   LAN mode:  npm run dev:host
echo   Preview:   npm run preview:host
echo.
echo   Start Ollama separately:
echo     ollama serve
echo     ollama pull llama3
echo.
echo   Press Ctrl+C to stop.
echo   ─────────────────────────────────────────
echo.

call npm run dev
pause
