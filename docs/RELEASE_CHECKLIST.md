# Release Checklist — TheLedgerBook v1.0.0

> Use this checklist before publishing a GitHub release.

## Pre-Release Verification

- [ ] Repo visibility set to Public (or confirmed as intended)
- [ ] `README.md` renders correctly on GitHub
- [ ] Screenshots in `docs/assets/` display correctly in README
- [ ] `LICENSE` present and correct (MIT)
- [ ] `CHANGELOG.md` updated for this version
- [ ] `SECURITY.md` present
- [ ] `docs/PRIVACY.md` present and accurate
- [ ] `CONTRIBUTING.md` present

## Build & Test

- [ ] `npm run typecheck` passes (0 errors)
- [ ] `npm run build` passes
- [ ] `npm run audit:secrets` — ALL CLEAR
- [ ] `npm run validate:csv` passes (if CSV available)
- [ ] App launches cleanly with `npm run dev`
- [ ] CSV import works (test with `data/hyperliquid-trade-history.csv`)
- [ ] Dashboard renders with correct metrics
- [ ] AI Coach loads without runtime errors

## Content Review

- [ ] No hardcoded secrets, keys, or credentials in any tracked file
- [ ] No personal paths or user-identifying data in docs
- [ ] No telemetry, analytics, or hidden remote calls in code
- [ ] All README links resolve to existing files
- [ ] Release notes are public-ready

## Install Verification

- [ ] `scripts/install-linux.sh` runs cleanly
- [ ] `scripts/install-macos.sh` runs cleanly
- [ ] `scripts/install-windows.bat` runs cleanly
- [ ] Manual `npm install && npm run dev` works

## GitHub Release

- [ ] Version tag chosen (`v1.0.0`)
- [ ] Git tag created: `git tag -a v1.0.0 -m "v1.0.0 — First public release"`
- [ ] Release drafted on GitHub before publishing
- [ ] Release notes pasted from `docs/RELEASE_NOTES_v1.0.0.md`
- [ ] Release marked as latest
- [ ] Tag pushed: `git push origin v1.0.0`

## Post-Release

- [ ] Confirm release page renders correctly
- [ ] Confirm download/clone works for new users
- [ ] Monitor for early issues
