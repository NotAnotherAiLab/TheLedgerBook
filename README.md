# TheLedgerBook

> **Your edge lives on your machine.**

A local-first, Hyperliquid-exclusive trade journal and analytics dashboard with built-in AI coaching via local Ollama.

## Quick Start

```bash
cd /home/ceo/projects/TheLedgerBook
npm install
npm run dev
```

Open **http://localhost:5173**. Drag your Hyperliquid CSV onto Settings → Import.

Or use the startup script: `bash scripts/start-theledgerbook.sh`

### AI Features (Optional)

```bash
ollama serve              # Start Ollama (separate terminal)
ollama pull llama3        # Pull a model
```

Then go to Settings → Ollama → Test Connection. AI is fully optional.

### LAN / Network Mode

```bash
npm run dev:host          # Dev server on LAN
npm run preview:host      # Production build on LAN
```

## What It Does

- **Import** Hyperliquid CSV → instant forensic analysis
- **Dashboard:** 6 KPIs, equity curve, drawdown, PnL heatmap, top/bottom assets
- **Analytics:** Time-of-day matrix, hold time scatter, streak/fee/L-S/size analysis, 7 pattern detectors
- **Assets:** Per-asset deep dive with equity curve, L/S breakdown, monthly PnL
- **Journal:** Sortable/filterable sessions table, raw trades, AI commentary, tags and notes
- **Calendar:** Month grid with PnL badges, day detail panel, AI day review
- **AI Coach:** Ollama-powered commentary, daily summaries, pattern explanation, chat
- **Export:** CSV export of sessions and trades
- **Shortcuts:** `g d/p/a/j/c/i` navigation, `e s/t` export, `?` help

## Verification

```bash
npm run typecheck         # TypeScript strict — 0 errors
npm run build             # Production build
npm run validate:csv      # CSV validation (272 trades, 70 sessions, 9 assets)
```

## Tech Stack

React 19 + Vite 8 + TypeScript 6 | Zustand 5 | Recharts 3 | TanStack Table 8 | IndexedDB via Dexie.js | PapaParse | Local Ollama | Custom Holographic Glass HUD

## Documentation

| File | Purpose |
|---|---|
| `docs/VISION.md` | Product vision and scope |
| `docs/ARCHITECTURE.md` | Technical architecture and design decisions |
| `docs/DATA_MODEL.md` | TypeScript interfaces, CSV mapping, DB schema |
| `docs/FEATURES.md` | Complete feature specification with UX notes |
| `docs/ROADMAP.md` | Phased implementation plan and risk register |
| `docs/HANDOFF.md` | **Operator manual — start here** |
| `output/final-environment-check.md` | Build and environment verification |
| `output/project-status.json` | Machine-readable project status |

## Constraints

1. Hyperliquid ONLY
2. Local first — no cloud, no telemetry
3. Dark HUD theme only
4. TypeScript `strict: true`
5. AI features optional — app works fully without Ollama
6. No external UI libraries — custom CSS only

## License

MIT
