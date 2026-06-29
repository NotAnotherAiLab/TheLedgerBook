# TheLedgerBook

> **Your edge lives on your machine.**

A local-first, Hyperliquid-exclusive trade journal and analytics dashboard with pluggable AI providers — local Ollama or BYOK OpenAI-compatible APIs.

## Quick Start

```bash
cd ~/projects/TheLedgerBook
npm install
npm run dev
```

Open **http://localhost:5173**. Drag your Hyperliquid CSV onto Settings → Import.

### AI Providers

**Ollama (default, local):**
```bash
ollama serve && ollama pull llama3
```

**OpenAI-compatible (BYOK):** Settings → AI Provider → OpenAI-Compatible. Enter your API key (in-memory only, never saved). Works with DeepSeek, OpenRouter, and any `/chat/completions` endpoint.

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
