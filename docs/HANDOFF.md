# TheLedgerBook — Operator Handoff

> Version 1.0 | Phase 5 Complete | June 2026

## 1. What TheLedgerBook Is

TheLedgerBook is a **local-first, Hyperliquid-exclusive trade analytics dashboard** with built-in AI coaching via local Ollama. It runs entirely on your machine — no cloud, no accounts, no subscriptions.

Drag your Hyperliquid CSV export onto the app, and within seconds you get forensic-level performance analysis: equity curves, streak patterns, per-asset breakdowns, time-of-day heatmaps, fee drag, and AI commentary that actually reads your data.

## 2. What Is Complete Now

- **CSV Import:** Two Hyperliquid export formats supported (full schema + compact schema)
- **Dashboard:** 6 KPI cards, equity curve, drawdown chart, PnL heatmap calendar, top/bottom assets, session distribution, recent sessions
- **Performance Analytics:** Time-of-day matrix (7×24), hold time vs PnL scatter, streak analysis with summary cards, fee analysis with KPI row, long/short comparison chart + table, size vs PnL scatter
- **7 Pattern Detectors:** Revenge trading, overtrading, late-day fade, size creep, early exit, fee drag, asset bias — all client-side, no LLM required
- **Asset Breakdown:** Chip selector, 8 per-asset stat cards, equity curve, L/S comparison, monthly PnL, filtered sessions table
- **Trade Journal:** TanStack Table v8 sessions table with sort/filter/expand, raw trades table, AI commentary per session, session tagging and notes
- **Calendar:** Month grid with PnL badges, selected day detail panel with session list, AI day review
- **AI Coach (Ollama):** Session commentary, daily summaries, pattern explanation, AI chat over your data. AI is **fully optional** — app works 100% without Ollama.
- **Export:** CSV export of filtered sessions and raw trades
- **Keyboard Shortcuts:** `g d/p/a/j/c/i` for navigation, `e s`/`e t` for export, `?` for help
- **Lazy Loading:** Route-level code splitting for fast initial load

## 3. What Is Not Complete Yet

- Real-time live trade monitoring (WebSocket)
- Broker/exchange integrations beyond CSV
- Backtesting engine
- Multi-timeframe tick data analysis
- Authentication / multi-user
- Native desktop app packaging (Tauri planned for Phase 9)
- Mobile optimization (desktop-first)

## 4. Local Run Instructions

### Prerequisites
- **Node.js 18+** and **npm 9+**
- **Ollama** (optional — only needed for AI features)

### Quick Start

```bash
cd /home/ceo/projects/TheLedgerBook
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

### LAN / Network Mode

```bash
npm run dev:host        # Dev server exposed on LAN
npm run preview:host    # Production build exposed on LAN
```

Vite will print the network URL (e.g. `http://192.168.1.100:5173`). Other devices on your LAN can connect to that URL. Ollama remains local-only unless reconfigured.

### Import Your CSV

1. Navigate to **Settings** in the sidebar
2. Drag your Hyperliquid CSV onto the drop zone
3. Or click to browse and select the file

The validated CSV at `data/hyperliquid-trade-history.csv` can be used for testing.

### Startup Script

```bash
bash scripts/start-theledgerbook.sh     # Linux/macOS
scripts\start-theledgerbook.bat          # Windows
```

## 5. Ollama Instructions

### Install & Start

```bash
# Install: https://ollama.com/download

# Start Ollama (in a separate terminal)
ollama serve

# Pull a model
ollama pull llama3
```

### Verify Ollama Is Running

```bash
curl http://localhost:11434
# → "Ollama is running"

curl http://localhost:11434/api/tags
# → {"models":[{"name":"llama3:latest",...}]}
```

### Connect in TheLedgerBook

1. Go to **Settings → Ollama Configuration**
2. Endpoint should be `http://localhost:11434` (default)
3. Click **Test Connection**
4. Select your model from the dropdown
5. Status shows CONNECTED

## 6. CSV Validation

A validated Hyperliquid CSV lives at:
```
data/hyperliquid-trade-history.csv
```

To run the validation script:
```bash
npm run validate:csv
```

This parses the CSV, reconstructs sessions, computes metrics, and detects patterns. Expected output: 272 trades, 70 sessions, 9 assets, PASS.

## 7. Build Verification

```bash
npm run typecheck     # TypeScript strict mode check (0 errors expected)
npm run build         # Production build → dist/
npm run preview       # Preview the production build locally
npm run validate:csv  # CSV validation
```

## 8. Troubleshooting

| Problem | Fix |
|---|---|
| Build fails | Run `npm install`, then `npm run build`. Check Node version (18+). |
| Blank page | Open browser console. Check for import errors. Try `npm run dev`. |
| Ollama offline | Start Ollama: `ollama serve`. Verify: `curl localhost:11434`. |
| Model not found | Pull it: `ollama pull llama3`. Check available models in Settings. |
| CSV import fails | Run `npm run validate:csv` to check CSV format. Supported: 8-column compact and 12-column full schema. |
| App reachable on localhost but not LAN | Use `npm run dev:host` to expose on network. Check firewall. |
| LAN other devices can't connect | Use the IP printed by Vite (not localhost). Ensure devices are on same network. |

## 9. Future Roadmap

| Phase | Description |
|---|---|
| Phase 6 | Multi-timeframe analysis (1m/5m/15m tick data) |
| Phase 7 | Backtesting engine with strategy DSL |
| Phase 8 | Real-time monitoring via Hyperliquid WebSocket |
| Phase 9 | Tauri desktop app (native window, system tray) |
| Phase 10 | Strategy builder with drag-and-drop rule composition |

## 10. Project Layout

```
TheLedgerBook/
├── docs/                    # Architectural contracts + this handoff
│   ├── VISION.md
│   ├── ARCHITECTURE.md
│   ├── DATA_MODEL.md
│   ├── FEATURES.md
│   ├── UI_DESIGN_SYSTEM.md
│   ├── AI_ENGINE.md
│   ├── ROADMAP.md
│   └── HANDOFF.md
├── src/
│   ├── ai/                  # Ollama client, prompts, serializers
│   ├── components/          # charts/, tables/, hud/, ai/, common/
│   ├── db/                  # Dexie.js schema + queries
│   ├── engine/              # Parser, aggregator, metrics, risk, analytics, patterns
│   ├── hooks/               # Keyboard shortcuts
│   ├── pages/               # Dashboard, Performance, Assets, Journal, Calendar, Settings, AICoach
│   ├── store/               # Zustand: useTradeStore, useSettingsStore, useAiStore
│   ├── styles/              # HUD theme CSS
│   ├── types/               # TypeScript interfaces
│   └── utils/               # Formatters, chartColors, csvExport
├── scripts/                 # Validation + startup scripts
├── data/                    # Validated Hyperliquid CSV
├── output/                  # Validation reports + status files
├── package.json
├── vite.config.ts
└── README.md
```
