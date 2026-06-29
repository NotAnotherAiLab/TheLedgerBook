# TheLedgerBook

> **Your edge lives on your machine.**

A local-first, Hyperliquid-exclusive trade journal and analytics dashboard. The spiritual successor to TradesViz, purpose-built for on-chain perpetuals trading.

## What It Does

- Drag your Hyperliquid CSV export → instant forensic-level performance analysis
- Portfolio KPIs, equity curves, streak analysis, per-asset breakdowns
- AI-powered trade commentary via local Ollama (optional — works fully offline)
- Holographic glass HUD interface — a tactical trading terminal, not a SaaS dashboard
- Zero cloud, zero subscriptions, full data ownership

## Quick Start

### Prerequisites

- **Node.js** 18+ and **npm** 9+
- **Ollama** (optional — for AI features only)

### Setup

```bash
# Clone the repo
git clone https://github.com/NotAnotherAiLab/TheLedgerBook.git
cd TheLedgerBook

# Install dependencies
npm install

# Start dev server
npm run dev
```

The app opens at `http://localhost:5173`. Drag your Hyperliquid trade history CSV onto the drop zone or navigate to Settings → Import.

### AI Features (Optional)

Install Ollama and pull a model:

```bash
# Install Ollama: https://ollama.com/download
ollama pull llama3

# TheLedgerBook connects to http://localhost:11434 by default
# Configure endpoint and model in Settings → Ollama
```

## Tech Stack

- **Frontend:** React 18 + Vite 5 + TypeScript 5 (strict mode)
- **State:** Zustand + TanStack React Query
- **Charts:** Recharts + D3 (custom visualizations)
- **Tables:** TanStack Table v8
- **Storage:** IndexedDB via Dexie.js
- **CSV:** PapaParse
- **AI:** Local Ollama (HTTP API)
- **UI:** Custom CSS with CSS variables — no Tailwind, no MUI

## Project Structure

```
TheLedgerBook/
├── docs/                    # Architectural contracts (read these first)
│   ├── VISION.md            # Product vision — what and why
│   ├── ARCHITECTURE.md      # Technical architecture — how
│   ├── DATA_MODEL.md        # Data structures, CSV mapping, DB schema
│   ├── FEATURES.md          # Complete feature specification with UX notes
│   ├── UI_DESIGN_SYSTEM.md  # Holographic HUD design system
│   ├── AI_ENGINE.md         # Ollama integration, prompts, detectors
│   └── ROADMAP.md           # Phased implementation plan
├── src/
│   ├── components/          # Reusable UI (hud/, charts/, tables/, ai/)
│   ├── pages/               # Route-level page components
│   ├── store/               # Zustand state slices
│   ├── engine/              # Pure TS analytics (parser, metrics, risk)
│   ├── ai/                  # Ollama client, prompts, detectors
│   ├── db/                  # Dexie.js schema and queries
│   ├── types/               # TypeScript interfaces
│   ├── utils/               # Formatters, helpers, constants
│   └── styles/              # CSS (variables, HUD theme, animations)
├── public/                  # Static assets and fonts
└── index.html
```

## Development

```bash
npm run dev       # Start Vite dev server
npm run build     # Production build → dist/
npm run preview   # Preview production build
npm test          # Run tests (Vitest)
npm run lint      # Lint TypeScript
```

## Phases

| Phase | Status | Description |
|---|---|---|
| **Phase 1** | ⬜ | Foundation — scaffold, HUD theme, data engine, CSV import |
| **Phase 2** | ⬜ | Core Dashboard — KPIs, charts, sessions table, asset breakdown |
| **Phase 3** | ⬜ | Analytics — time-of-day, hold time, streaks, fee analysis |
| **Phase 4** | ⬜ | AI Coach — Ollama integration, detectors, commentary, chat |
| **Phase 5** | ⬜ | Polish — calendar, tagging, export, shortcuts, performance |

See [docs/ROADMAP.md](docs/ROADMAP.md) for detailed task breakdowns and exit criteria.

## Constraints (Non-Negotiable)

1. **Hyperliquid ONLY.** No generic broker abstractions.
2. **Local first.** No external API calls (except localhost Ollama).
3. **Dark HUD theme only.** No light mode.
4. **TypeScript `strict: true`.** No `any` types.
5. **Metrics in `src/engine/`.** No business logic in components.
6. **AI features are optional.** App works fully without Ollama.
7. **No external UI libraries.** Custom CSS only.
8. **Virtual scrolling** for tables with >500 rows.
9. **Conventional commits:** `feat(phase-N): description`

## License

MIT
