#!/usr/bin/env bash
# TheLedgerBook — Secret Audit Script
# Scans the repository for potential secrets before public push.
# Run: npm run audit:secrets

set -e
REPO="$(cd "$(dirname "$0")/.." && pwd)"
cd "$REPO"

echo "🔐 TheLedgerBook Secret Audit"
echo "=============================="
echo ""

FOUND=0

check_pattern() {
  local desc="$1"
  local pattern="$2"
  local matches
  matches=$(grep -rnI "$pattern" \
    --exclude-dir=node_modules \
    --exclude-dir=.git \
    --exclude-dir=dist \
    --exclude-dir=coverage \
    --exclude='*.lock' \
    --exclude='*.log' \
    --exclude='audit-secrets.sh' \
    --exclude='SECURITY.md' \
    . 2>/dev/null || true)

  if [ -n "$matches" ]; then
    echo "  ⚠  $desc — FOUND:"
    echo "$matches" | while read -r line; do echo "     $line"; done
    FOUND=$((FOUND + 1))
  else
    echo "  ✓  $desc — not found"
  fi
}

echo "Scanning for secret patterns..."
echo ""

check_pattern "OpenAI-style API keys (sk-)" 'sk-[A-Za-z0-9]{20,}'
check_pattern "Bearer auth headers" 'Bearer [A-Za-z0-9_\-\.]{10,}'
check_pattern "Private keys (BEGIN)" 'BEGIN.*PRIVATE KEY'
check_pattern "RSA private keys" 'BEGIN RSA PRIVATE KEY'
check_pattern "Mnemonic phrases" 'mnemonic'
check_pattern "Seed phrases" 'seed.phrase|seed_phrase'
check_pattern "API key assignments" 'api_key\s*[:=]\s*["\x27]?[A-Za-z0-9_\-]{8,}'
check_pattern "PRIVATE_KEY assignments" 'PRIVATE_KEY\s*[:=]\s*["\x27]?[A-Za-z0-9]'
check_pattern "Wallet hex addresses (starts 0x)" '0x[0-9a-fA-F]{40,}'
check_pattern "Hardcoded home paths" '/home/ceo|/Users/[a-z]+/'

echo ""
echo "=============================="
if [ "$FOUND" -eq 0 ]; then
  echo "✅ ALL CLEAR — No secrets detected"
else
  echo "❌ $FOUND issue(s) found — review above before pushing"
fi
