# TheLedgerBook v1.0.0 — First Public Release

> June 2026

TheLedgerBook is a local-first, Hyperliquid-exclusive trade analytics dashboard with cinematic HUD styling and optional AI coaching. Import your Hyperliquid CSV and immediately get full session analytics, behavioral pattern detection, journaling, and AI-assisted commentary — all running locally on your machine.

## Highlights

- **CSV import** validated against real Hyperliquid trade history exports
- **Full analytics suite**: time-of-day matrix, hold-time scatter, streak analysis, fee drag, long/short comparison, size vs PnL
- **Trade journal**: full-fidelity sessions with tags, notes, and CSV export
- **AI coaching**: local Ollama (private) or BYOK cloud providers (DeepSeek, OpenAI, Anthropic, Gemini, OpenRouter)
- **Cinematic HUD**: Jayse Hansen-inspired holographic interface
- **Local-first**: no account, no backend, no telemetry. Your data stays on your machine.

## Privacy

- **CSV + no AI**: all data local (IndexedDB + localStorage)
- **CSV + Ollama**: prompts sent to localhost. Nothing leaves your machine.
- **CSV + BYOK**: prompts sent to your configured cloud provider. Uses your key.

API keys default to memory-only (lost on refresh). Device/session persistence is explicit opt-in with warnings.

Full privacy model: [`docs/PRIVACY.md`](docs/PRIVACY.md)

## Installation

```bash
git clone https://github.com/NotAnotherAiLab/TheLedgerBook.git
cd TheLedgerBook
npm install
npm run dev
```

One-command install scripts available for Windows, Linux, and macOS.

## Requirements

- Node.js 18+
- npm
- Ollama (optional — for local AI coaching)

## Known Limitations

- CSV-only import. No live Hyperliquid API connection yet.
- No desktop binaries yet (planned for future release).
- AI quality depends on the model and provider you choose.
- BYOK cloud AI sends your trade metrics to the selected provider.

## What's Next

- Desktop binaries (Tauri — Windows/Linux/macOS)
- Real-time Hyperliquid API monitoring
- Multi-timeframe chart analysis
- Backtesting engine

## Quick Verification

```bash
npm run typecheck    # TypeScript strict — 0 errors
npm run build        # Production build
npm run audit:secrets # Secret scan
```

---

**Built for Hyperliquid traders. Your data, your machine, your edge.**
