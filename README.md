# TheLedgerBook

> **Your edge lives on your machine.**

A local-first, Hyperliquid-exclusive trade journal and analytics dashboard with pluggable AI providers — local Ollama or BYOK OpenAI-compatible APIs.

## Quick Start

```bash
# Linux / macOS
bash scripts/install-linux.sh   # or install-macos.sh

# Windows
scripts\install-windows.bat

# Then start
npm run dev
```

Open **http://localhost:5173**. Import your Hyperliquid CSV under Settings.

### AI Providers (optional)

**Ollama (local, private):**
```bash
ollama serve && ollama pull llama3
```

**BYOK (DeepSeek, OpenAI, Anthropic, Gemini, OpenRouter):** Settings → AI Provider. API key held in memory by default — never persisted unless you explicitly opt in.

### LAN / Network Mode

```bash
npm run dev:host
```

## Features

- **Import** Hyperliquid CSV → instant forensic analysis
- **Dashboard:** 6 KPIs, equity curve, drawdown, PnL heatmap, top/bottom assets
- **Analytics:** Time-of-day matrix, hold time scatter, streak/fee/L-S/size analysis, 7 pattern detectors
- **Journal:** Sessions table with fill expansion, raw trades, AI commentary, tags and notes
- **Calendar:** Month grid with PnL badges, day detail panel
- **AI Coach:** Session commentary, daily summaries, pattern explanation, chat — Ollama or BYOK
- **Export:** CSV export of sessions and trades
- **Shortcuts:** `g d/p/a/j/c/i`, `?` help, `e s/t` export

## Verification

```bash
npm run typecheck         # TypeScript strict — 0 errors
npm run build             # Production build
npm run validate:csv      # CSV validation
npm run audit:secrets     # Secret scan before public push
```

## Documentation

| File | Purpose |
|---|---|
| `docs/HANDOFF.md` | Operator manual |
| `docs/SECURITY.md` | Secret handling + BYOK policy |
| `docs/PRIVACY.md` | Full privacy model — what stays local, what may leave |
| `docs/AI_PROVIDERS.md` | Supported providers + setup |
| `docs/ARCHITECTURE.md` | Technical architecture |
| `output/project-status.json` | Machine-readable status |

## Constraints

1. Hyperliquid ONLY
2. Local first — no cloud, no telemetry
3. Dark HUD theme only
4. TypeScript `strict: true`
5. AI optional — app works fully without any provider
6. BYOK keys in-memory only, never persisted
7. No external UI libraries — custom CSS only

## License

MIT
