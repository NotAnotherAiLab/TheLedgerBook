# AGENTS.md — TheLedgerBook

> Hermes Agent Operating Contract for TheLedgerBook

## Project Identity

- **Project:** TheLedgerBook
- **Repo:** https://github.com/NotAnotherAiLab/TheLedgerBook.git
- **Stack:** React 18 + Vite 5 + TypeScript 5 (strict mode)
- **Mission:** Local-first Hyperliquid trade journal and analytics dashboard

## Instruction Hierarchy

When documents conflict, the following order resolves ambiguity:

1. **Non-negotiable constraints** (10 rules in README.md) — ABSOLUTE
2. **docs/ROADMAP.md** — current phase task list
3. **docs/ARCHITECTURE.md** — component structure, state flow, routing
4. **docs/DATA_MODEL.md** — type definitions, DB schema, computation signatures
5. **docs/UI_DESIGN_SYSTEM.md** — CSS variables, panel specs, motion rules
6. **docs/AI_ENGINE.md** — Ollama integration, prompt templates, detectors
7. **docs/FEATURES.md** — UX behavior, empty states, error handling
8. **docs/VISION.md** — product philosophy, what NOT to build

## Session Conventions

### Before Writing Code

1. **Read the docs.** At minimum: ARCHITECTURE.md + DATA_MODEL.md + current phase from ROADMAP.md.
2. **No code until docs are read.** The docs are the architectural contracts.
3. **Follow the phase gates.** Phase N depends on Phase N-1. Do not skip phases.

### While Working

- **All metrics in `src/engine/`.** Components call engine functions — they never compute metrics inline.
- **TypeScript `strict: true`.** No `any`. No `@ts-ignore` without documented justification.
- **HUD theme only.** Reference `UI_DESIGN_SYSTEM.md` for all CSS. No light mode code.
- **AI is optional.** Every AI-dependent component renders a graceful offline state when Ollama is unreachable.
- **No external UI libs.** No Tailwind, no MUI, no component libraries.

### After Changes

- **Git commit per phase:** `feat(phase-N): description`
- **Update ROADMAP.md** checkbox when task is complete
- **Update README.md** if project structure or setup changes

## Key Files Reference

| File | Use When |
|---|---|
| `docs/VISION.md` | Clarifying scope, deciding what NOT to build |
| `docs/ARCHITECTURE.md` | Component decisions, data flow, routing |
| `docs/DATA_MODEL.md` | All type definitions, CSV mapping, DB queries |
| `docs/FEATURES.md` | Implementing a feature — UX, empty states, errors |
| `docs/UI_DESIGN_SYSTEM.md` | All CSS, component styling, animations |
| `docs/AI_ENGINE.md` | Ollama integration, prompts, pattern detectors |
| `docs/ROADMAP.md` | Current task, next task, phase dependencies |

## Pitfalls

- **Don't abstract for future brokers.** Hyperliquid ONLY. The CSV format, field names, and AI prompts are Hyperliquid-specific.
- **Don't add a light mode.** Ever. It's a constraint, not a suggestion.
- **Don't call external APIs.** Only localhost:11434 (Ollama). No telemetry, no analytics.
- **Don't add npm UI libraries.** Custom CSS only.
- **Don't compute metrics in components.** Use `src/engine/` functions.
- **Don't break AI optionality.** If Ollama is offline, the app must still be 100% functional.
- **Don't skip the testing gate.** Each phase has exit criteria — meet them before committing.
