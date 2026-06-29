# TheLedgerBook

> **Your edge lives on your machine.**
>
> A local-first, Hyperliquid-exclusive trade analytics dashboard with futuristic HUD styling and optional local AI coaching.

[![Local-First](https://img.shields.io/badge/local--first-✓-00d4aa)](.) [![Hyperliquid](https://img.shields.io/badge/hyperliquid-only-00a8cc)](.) [![License: MIT](https://img.shields.io/badge/license-MIT-00d4aa)](./LICENSE) [![React](https://img.shields.io/badge/react-18-00a8cc)](.) [![Ollama](https://img.shields.io/badge/ollama-optional-00d4aa)](.)

<p align="center">
  <img src="docs/assets/ledger-wordmark.svg" alt="TheLedgerBook" height="52" />
  <img src="docs/assets/ai-core-glyph.svg" alt="AI Core" height="52" />
</p>

---

## What It Does

Import your Hyperliquid trade history CSV and immediately get:

- **Session analytics** — PnL, win rate, fees, drawdown, asset breakdown
- **Performance lab** — Time-of-day matrix, hold-time scatter, streak analysis, fee drag, long/short comparison
- **Trade journal** — Full fidelity with fill expansion, raw trades, tagging, and notes
- **Calendar review** — Month grid with per-day PnL and session detail
- **AI coaching** — Optional local Ollama or BYOK cloud AI for session commentary and pattern analysis
- **Everything local** — No account, no backend, no telemetry. Your trade data stays on your machine.

---

## Screenshots

<p align="center">
  <img src="docs/assets/screenshot_1.png" alt="Dashboard" width="48%" />
  <img src="docs/assets/screenshot_2.png" alt="Performance Analytics" width="48%" />
</p>
<p align="center">
  <img src="docs/assets/screenshot_3.png" alt="AI Coach" width="48%" />
  <img src="docs/assets/screenshot_4.png" alt="Journal" width="48%" />
</p>
<p align="center">
  <img src="docs/assets/screenshot_5.png" alt="Assets" width="48%" />
  <img src="docs/assets/screenshot_6.png" alt="Calendar" width="48%" />
</p>
<p align="center">
  <img src="docs/assets/screenshot_7.png" alt="Settings" width="48%" />
</p>

*Dashboard · Performance · AI Coach · Journal · Assets · Calendar · Settings*

---

## Features

### CSV Import & Analysis
- Drag-and-drop Hyperliquid CSV import
- Automatic session reconstruction (open/close grouping)
- Portfolio metrics, daily stats, asset breakdowns
- Pattern detection (revenge trading, overtrading, late-day fade, size creep, etc.)

### Performance Analytics
- **Time-of-day heatmap** — find your best and worst trading hours
- **Hold time vs PnL scatter** — see quick losses vs patient winners
- **Streak analysis** — visualize behavioral momentum
- **Fee analysis** — gross vs net, fee drag ratio
- **Long/Short comparison** — per-asset directional asymmetry
- **Size vs PnL scatter** — spot size creep and oversized losses

### Journal & Calendar
- Full session table with sort, filter, expand
- Raw trades view for each session
- Session tagging (FOMO, A+ Setup, Revenge, etc.) and notes
- Month-grid calendar with PnL badges
- CSV export for filtered sessions and trades

### AI Coaching (Optional)
- **Ollama** — local, private. Nothing leaves your machine.
- **BYOK providers** — DeepSeek, OpenAI, Anthropic, Gemini, OpenRouter
- Session commentary, daily summaries, pattern explanation
- AI chat grounded in your actual trade data
- Pluggable provider architecture — easily extensible

### Cinematic HUD Interface
- Jayse Hansen / Ender's Game-inspired holographic design
- Animated sidebar branding (parasited wordmark, reactor-core glyph)
- Ambient scanlines, panel sweeps, corner brackets
- Beam scanner navigation effects
- Keyboard shortcuts (`g d` Dashboard, `g p` Performance, `?` help)

---

## Privacy Model

| Mode | Privacy Level |
|---|---|
| CSV import, no AI | 🟢 All data stays local. IndexedDB + localStorage only. |
| CSV + Ollama | 🟢 Prompts sent to localhost. Nothing leaves your machine. |
| CSV + BYOK cloud AI | 🟡 Prompts + metrics sent to your configured provider. Review their privacy policy. |

- **No account required**
- **No backend server**
- **No telemetry or analytics**
- **No hidden uploads**
- **API keys default to memory-only** (lost on refresh)
- Device/session key persistence is explicit opt-in with warnings

Full details: [`docs/PRIVACY.md`](docs/PRIVACY.md) · [`docs/SECURITY.md`](docs/SECURITY.md)

---

## Installation

### Prerequisites
- **Node.js 18+**
- npm (comes with Node)

### One-Command Install

**Linux:**
```bash
bash scripts/install-linux.sh
```

**macOS:**
```bash
bash scripts/install-macos.sh
```

**Windows:**
```bat
scripts\install-windows.bat
```

### Manual Install

```bash
git clone https://github.com/NotAnotherAiLab/TheLedgerBook.git
cd TheLedgerBook
npm install
npm run dev
```

Open **http://localhost:5173**.

### LAN / Network Mode

```bash
npm run dev:host
```

---

## Usage

1. **Start the app** — `npm run dev`
2. **Import your CSV** — Settings → Data Import → drop your Hyperliquid trade history CSV
3. **Review Dashboard** — KPIs, equity curve, PnL heatmap, recent sessions
4. **Explore Performance** — time-of-day, streaks, fees, long/short bias
5. **Journal** — tag sessions, add notes, export filtered data
6. **Calendar** — month view with per-day PnL and session detail

### Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `g d` | Dashboard |
| `g p` | Performance |
| `g j` | Journal |
| `g c` | Calendar |
| `g a` | Assets |
| `g i` | AI Coach |
| `?` | Shortcut help |
| `e s` | Export sessions CSV |
| `e t` | Export trades CSV |

---

## AI Setup

### Ollama (Recommended — Local & Private)

```bash
ollama serve
ollama pull llama3
```

Then select Ollama in Settings → AI Provider Configuration.

### BYOK Providers

1. Settings → AI Provider Configuration
2. Select provider preset (DeepSeek, OpenAI, Anthropic, Gemini, OpenRouter, or Custom)
3. Enter your API key
4. Click Test Connection

**Note:** When using cloud AI providers, your prompts and trade metrics are sent to that provider's API. Use low-privilege or spend-limited keys.

Full provider docs: [`docs/AI_PROVIDERS.md`](docs/AI_PROVIDERS.md)

---

## Verification

```bash
npm run typecheck         # TypeScript strict — 0 errors
npm run build             # Production build
npm run validate:csv      # CSV validation
npm run audit:secrets     # Secret scan before public push
```

---

## Documentation

| File | Purpose |
|---|---|
| [`docs/HANDOFF.md`](docs/HANDOFF.md) | Full operator manual |
| [`docs/PRIVACY.md`](docs/PRIVACY.md) | Privacy model — what stays local, what may leave |
| [`docs/SECURITY.md`](docs/SECURITY.md) | Secret handling, BYOK risks, release posture |
| [`docs/AI_PROVIDERS.md`](docs/AI_PROVIDERS.md) | Supported providers, setup, presets |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Technical architecture |

---

## Roadmap

- Desktop binaries (Tauri — Windows/Linux/macOS)
- Real-time Hyperliquid API monitoring
- Multi-timeframe chart analysis
- Backtesting engine
- Packaged one-click installers

Want something sooner? Open an issue.

---

## How This Was Built

TheLedgerBook was built using a **spec-first AI workflow** inspired by Software 3.0 thinking — where prompts and specifications act as a key part of the program definition.

1. **Define the product in Markdown** — architecture docs, data models, UI design system, and feature specs were written before any code.
2. **Hand the spec to an AI coding agent** — each phase was executed by Hermes against a detailed prompt, with the docs as source of truth.
3. **Iterate visually and functionally** — human review, browser debugging, and taste-driven refinement shaped the result.
4. **Harden for release** — secret audit, privacy docs, install scripts, and public README polish.
5. **Publish** — a local-first Hyperliquid dashboard, built in record time at very low API cost.

The human defined the direction. The AI accelerated the implementation. Together they produced a stable, privacy-respecting, production-quality tool — for a few USD in API credits.

*This repo is also an example of what disciplined spec-first AI software building looks like in practice.*

---

## License

MIT — see [`LICENSE`](LICENSE).

---

**Built for Hyperliquid traders. Your data, your machine, your edge.**
