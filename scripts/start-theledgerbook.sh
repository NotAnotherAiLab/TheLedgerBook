#!/usr/bin/env bash
#
# TheLedgerBook — Local Startup Script
# Run this from the project root: bash scripts/start-theledgerbook.sh
#

set -e

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$PROJECT_DIR"

echo ""
echo "  ╔══════════════════════════════════════╗"
echo "  ║       TheLedgerBook v1.0             ║"
echo "  ║  Hyperliquid Trade Analytics Terminal║"
echo "  ╚══════════════════════════════════════╝"
echo ""
echo "  Your edge lives on your machine."
echo ""

# Check Node
if ! command -v node &>/dev/null; then
  echo "  ❌ Node.js is not installed. Install Node 18+ from https://nodejs.org"
  exit 1
fi

echo "  ✓ Node $(node --version)"

# Install deps if node_modules missing
if [ ! -d "node_modules" ]; then
  echo "  Installing dependencies..."
  npm install
else
  echo "  ✓ Dependencies installed"
fi

# Check for validated CSV
CSV_PATH="./data/hyperliquid-trade-history.csv"
if [ -f "$CSV_PATH" ]; then
  echo "  ✓ Validated CSV found at $CSV_PATH"
else
  echo "  ⚠ No CSV found at $CSV_PATH"
  echo "    Place your Hyperliquid trade history CSV there, or import via the app Settings."
fi

echo ""
echo "  ─────────────────────────────────────────"
echo "  Starting TheLedgerBook..."
echo ""
echo "  App:    http://localhost:5173"
echo "  Ollama: http://localhost:11434/api"
echo ""
echo "  To expose on your LAN:"
echo "    npm run dev:host     (dev mode)"
echo "    npm run preview:host (production preview)"
echo ""
echo "  Ollama must be started separately:"
echo "    ollama serve          (start Ollama)"
echo "    ollama pull llama3    (pull a model)"
echo ""
echo "  Press Ctrl+C to stop."
echo "  ─────────────────────────────────────────"
echo ""

npm run dev
