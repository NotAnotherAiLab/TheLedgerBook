# Contributing to TheLedgerBook

Thanks for your interest. This is a local-first, Hyperliquid-exclusive trade analytics dashboard. Contributions are welcome.

## Getting Started

```bash
git clone https://github.com/NotAnotherAiLab/TheLedgerBook.git
cd TheLedgerBook
npm install
npm run dev
```

## Tech Stack

- React 18 + TypeScript (strict)
- Vite 5
- Zustand (state)
- Dexie (IndexedDB)
- Recharts (charts)
- TanStack Table v8 (tables)
- Custom CSS (no UI frameworks)

## Coding Style

- TypeScript `strict: true` — no `any`, no `@ts-ignore` without justification
- All metrics computation in `src/engine/` — never inline in components
- Match existing HUD theme conventions (dark, cyan-accented, monospace data)
- No external UI component libraries
- AI is optional — every AI-dependent component renders a graceful offline state

## Before Submitting

```bash
npm run typecheck    # Must pass with 0 errors
npm run build        # Must pass
npm run audit:secrets # Must pass
```

## Reporting Bugs

Open a GitHub issue. Include:
- What you expected
- What happened
- Steps to reproduce
- Browser + OS

## Suggesting Features

Open an issue with the `enhancement` label. Describe the problem you want to solve, not just the solution.

## Security Issues

See [`SECURITY.md`](SECURITY.md). Do not post security-sensitive issues publicly.

## License

MIT — see [`LICENSE`](LICENSE).
