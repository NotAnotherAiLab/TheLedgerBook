# TheLedgerBook

> **Your edge lives on your machine.**

A local-first, Hyperliquid-exclusive trade journal and analytics dashboard with built-in AI coaching via local Ollama.

## What It Does

- **Import:** Drag your Hyperliquid CSV export → instant forensic-level analysis
- **Dashboard:** 6 KPIs, equity curve, drawdown chart, PnL heatmap calendar, top/bottom assets, session distribution, recent sessions
- **Performance Analytics:** Time-of-day matrix, hold time scatter, streak analysis, fee analysis, long/short comparison, size vs PnL — plus 7 heuristic pattern detectors
- **Asset Breakdown:** Per-asset deep dive with chip selector, 8 stat cards, equity curve, L/S comparison, monthly PnL, filtered sessions
- **Trade Journal:** Sortable/filterable sessions table with fill expansion, raw trades table, AI commentary per session, tagging and notes
- **Calendar:** Month grid view with PnL badges, selected day detail panel, AI day review
- **AI Coach:** Local Ollama integration — session commentary, daily summaries, pattern explanation, AI chat over your data. All AI is optional.
- **Export:** CSV export of sessions and trades
- **Keyboard Shortcuts:** `g d` Dashboard, `g p` Performance, `g a` Assets, `?` help, `e s` export sessions, `e t` export trades
- **Zero cloud, zero subscriptions, full data ownership**

## Quick Start

```bash
git clone https://github.com/NotAnotherAiLab/TheLedgerBook.git
cd TheLedgerBook
npm install
npm run dev
```

Open `http://localhost:5173`. Drag your Hyperliquid trade history CSV onto Settings → Import.

### AI Features (Optional)

```bash
# Install Ollama: https://ollama.com/download
ollama pull llama3

# TheLedgerBook connects to http://localhost:11434 by default
# Configure in Settings → Ollama → Test Connection
```

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18 + Vite 5 + TypeScript 5 (strict) |
| State | Zustand + TanStack React Query |
| Charts | Recharts + D3 |
| Tables | TanStack Table v8 + React Virtual |
| Storage | IndexedDB via Dexie.js |
| CSV | PapaParse |
| AI | Local Ollama (HTTP API) |
| UI | Custom CSS + CSS Variables — Holographic Glass HUD |

## Features by Phase

| Phase | Status | Features |
|---|---|---|
| Phase 1 | ✓ | Foundation: Vite scaffold, HUD theme, CSV parser, metrics engine, IndexedDB, settings |
| Phase 2 | ✓ | Core Dashboard: KPIs, equity curve, drawdown, heatmap calendar, assets, sessions table |
| Phase 3 | ✓ | Performance Analytics: time-of-day, hold time, streak, fee, long/short, size vs PnL, pattern detectors |
| Phase 4 | ✓ | AI Coach: Ollama client, session commentary, daily summaries, pattern narrative, AI chat |
| Phase 5 | ✓ | Polish: session tagging, CSV export, month calendar, keyboard shortcuts, lazy loading, virtualization |

## Constraints

1. Hyperliquid ONLY — no generic broker abstractions
2. Local first — no external API calls except localhost Ollama
3. Dark HUD theme only
4. TypeScript `strict: true`
5. Metrics in `src/engine/` — no business logic in components
6. AI features are optional — app works fully without Ollama
7. No external UI libraries — custom CSS only

## Known Limitations

- CSV parser supports two Hyperliquid export formats (full schema and compact schema)
- File System Access API (auto-watch folder) requires Chromium
- AI quality depends on local Ollama model quality
- No mobile optimization (desktop-first)

## License

MIT
