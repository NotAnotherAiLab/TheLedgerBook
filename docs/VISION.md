# VISION.md — TheLedgerBook

> Version: 1.0.0 | Owner: TheLedgerBook Team | Last Updated: 2026-06-29

## What TheLedgerBook Is

TheLedgerBook is a **local-first, Hyperliquid-exclusive trade analytics dashboard**. It is the spiritual successor to TradesViz, purpose-built for on-chain perpetuals trading on Hyperliquid.

This is NOT a generic multi-broker trade journal. TheLedgerBook is designed for one ecosystem and one ecosystem only: **Hyperliquid** — perpetuals, spot, and vaults. Every feature, metric, and AI prompt is native to the Hyperliquid data model and trading patterns.

## Who It's For

**Self-hosted traders and crypto degens** who:
- Export their Hyperliquid trade history CSV
- Want **forensic-level performance analysis** — not just PnL summaries
- Value data sovereignty: zero cloud, zero subscriptions
- Trade across 50-150+ perp pairs and need per-asset breakdowns
- Want AI commentary that understands perpetuals, funding rates, and liquidation mechanics

## Core Philosophy

> **Your data. Your machine. Your edge.**

TheLedgerBook runs entirely on your local machine:
- **Zero cloud dependency.** No accounts, no SaaS login, no telemetry.
- **Full data ownership.** Your trade history lives in your browser's IndexedDB. Delete it, export it, back it up — it's yours.
- **Local AI.** Uses your local Ollama instance for AI commentary. No API keys. No data leaves your machine.
- **Offline-capable.** Works fully without internet. CSV import, analysis, AI — all local.
- **No subscriptions.** Install once, run forever.

## What TheLedgerBook Beats TradesViz At (Hyperliquid Context)

TradesViz is an excellent general-purpose trade journal. But for Hyperliquid perpetuals traders, TheLedgerBook wins on:

| Capability | TradesViz | TheLedgerBook |
|---|---|---|
| **Funding rate awareness** | No native understanding | Tracks funding impact on session PnL, flags funding-sensitive patterns |
| **Liquidation events** | Generic "exit" — no liquidation context | Native liquidation classification, before/after metrics |
| **Vault positions** | No support | Vault-aware aggregation and performance tracking |
| **Cross-margin logic** | Portfolio margin only | Models cross-margin position sizing, available margin tracking |
| **150+ perp pairs** | Designed for 10-20 tickers | Scales to 150+ assets with aggregation and filtering |
| **AI commentary** | Equities-focused, generic | Trained on perpetuals logic: funding, leverage, liquidations, R-multiples |
| **CSV import** | Manual upload each time | Drag-and-drop zone + auto-watch folder via File System Access API |
| **UI aesthetic** | Beige SaaS dashboard | Holographic glass HUD — tactical trading terminal |
| **Friction** | Multi-step import → analyze | Drag CSV → instant analysis |

## Product Vision Statement

A Hyperliquid trader drags their CSV export onto TheLedgerBook and within seconds sees their entire trading history rendered as an instrument-grade performance dashboard — equity curves, streak analysis, per-asset breakdowns, AI coaching commentary, and behavioral pattern detection — all running locally with zero cloud dependency and a cinematic HUD interface that feels like a mission-critical terminal, not a SaaS product.

## What TheLedgerBook Is NOT

- **NOT a multi-broker aggregator.** No Binance, Bybit, Coinbase imports. Hyperliquid only.
- **NOT a cloud service.** No data leaves your machine. Ever.
- **NOT an order execution platform.** It's post-trade analysis, not a trading interface.
- **NOT a social platform.** No leaderboards, no sharing, no community features.
- **NOT a mobile app.** Desktop-first browser application (mobile responsive as secondary).
- **NOT a light-mode app.** Dark HUD theme only. This is a trading terminal.

## Success Criteria

1. **Usability gate:** User drags CSV → sees full dashboard within 3 seconds (for <10K trades)
2. **Correctness gate:** All metrics match manual calculation within 0.1%
3. **Performance gate:** Dashboard renders at 60fps with 50K+ trades loaded
4. **AI quality gate:** Session commentary provides actionable, non-obvious insight ≥70% of the time
5. **Adoption gate:** Used weekly by the core Hyperliquid trading community

## Long-Term Vision

- **Phase 1-5:** Core analytics, dashboard, AI coach, polish (this build)
- **Phase 6:** Multi-timeframe analysis (1m/5m/15m tick data, if available)
- **Phase 7:** Backtesting engine against historical data
- **Phase 8:** Real-time trade monitoring via Hyperliquid WebSocket
- **Phase 9:** Tauri desktop app (native window, system tray, keyboard shortcuts)
- **Phase 10:** Strategy builder with drag-and-drop rule composition
