#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/.."

echo
echo "  TheLedgerBook — Local Hyperliquid Trade Analytics"
echo "  =================================================="
echo

# macOS: check for Homebrew-installed node or system node
if ! command -v node &> /dev/null; then
    echo "[*] Node.js not found. Install via:"
    echo "    brew install node"
    echo "  Or download from: https://nodejs.org/"
    exit 1
fi

echo "[*] Installing dependencies..."
npm install

# Set up git hooks for auto-changelog
git config core.hooksPath .githooks 2>/dev/null || true

echo
echo "  Setup complete."
echo
echo "  Start the app:"
echo "    npm run dev"
echo
echo "  Or start with LAN access:"
echo "    npm run dev:host"
echo
echo "  For Ollama AI coaching (optional):"
echo "    brew install ollama"
echo "    ollama serve"
echo "    ollama pull llama3"
echo
echo "  Import your Hyperliquid CSV under Settings."
echo
