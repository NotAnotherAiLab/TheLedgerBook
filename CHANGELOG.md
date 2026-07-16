# Changelog

All notable changes to TheLedgerBook will be documented in this file.

Format based on [Keep a Changelog](https://keepachangelog.com/).

## [Unreleased]

### Changed
- Add auto-changelog script and post-commit hook for main branch

### Fixed
- Lock dev server to port 5173 with strictPort: true
- Correct PnL calculation — include all trade formats, close flipped sessions, count open-session PnL
- Convert beam scan to GPU-composited transform, soften reduced-motion rule
- Resolve Windows/Brave browser console errors and visual issues
- Correct PnL calculation, position tracking, and raw fill handling

## [1.0.0] — 2026-06-29


### Added
- Hyperliquid CSV import with automatic session reconstruction
- Dashboard: 6 KPIs, equity curve, drawdown, PnL heatmap, top/bottom assets
- Performance analytics: time-of-day matrix, hold-time scatter, streak analysis, fee drag, long/short comparison, size vs PnL
- Trade journal: sessions table with fill expansion, raw trades view, sort/filter/pagination
- Calendar: month-grid view with per-day PnL badges and session detail
- Assets page: per-asset stats, long/short breakdown, monthly PnL
- 7 behavioral pattern detectors (revenge trading, overtrading, late-day fade, size creep, early exit, fee drag, asset bias)
- Session tagging with 9 common tags and freeform notes
- CSV export for filtered sessions and raw trades
- Keyboard shortcuts for navigation and export (`g d`, `g p`, `g j`, `g c`, `g a`, `g i`, `?`)
- Multi-provider AI: Ollama (local), DeepSeek, OpenAI, Anthropic, Gemini, OpenRouter, Custom OpenAI-compatible
- AI coaching: session commentary, daily summaries, pattern explanation, chat
- Page-aware AI context and query mode classification
- Response depth control (Compact/Standard/Deep) and full-context toggle
- Cinematic HUD/FUI interface with scanlines, panel sweeps, corner brackets
- Animated sidebar branding (parasited wordmark, reactor-core glyph)
- Beam scanner navigation effects
- Workspace persistence: IndexedDB storage, settings restore on startup
- API key persistence modes: memory-only (default), session, device with TTL
- Model discovery with curated catalogs for major providers
- Provider presets with auto-filled base URLs and model suggestions
- Three-platform install scripts (Windows, Linux, macOS)
- Public README with screenshots, privacy model, installation guide

### Changed
- Replaced Ollama-specific UI with generic multi-provider AI status
- Sidebar status updated to provider-agnostic AI CONNECTED / AI OFFLINE / AI NEEDS KEY / AI ERROR

### Fixed
- CSV parser updated to handle real Hyperliquid export format (M/D/YYYY dates, ntl column, side inference)
- Import deduplication: clear IndexedDB before every new CSV import
- AI response truncation: max_tokens increased from 512 to depth-dependent 512/1536/3072
- Chat error visibility: inline error banners with retry and Settings shortcuts
- Provider state synchronization between Settings and AI Coach

### Security
- Full secret audit: zero credentials in repository
- No telemetry, analytics, or remote logging
- API keys default to memory-only (lost on refresh)
- Device/session persistence is explicit opt-in with warnings
- Privacy model documented in docs/PRIVACY.md
- Release posture verified in docs/SECURITY.md
