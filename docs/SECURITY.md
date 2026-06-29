# SECURITY.md — TheLedgerBook

## Secret Handling Policy

TheLedgerBook is a **local-first, frontend-only** application. No secrets should ever be committed to this repository.

### Hard Rules

1. **No credentials in source code.** API keys, bearer tokens, private keys, seed phrases, and wallet secrets must never appear in `.ts`, `.tsx`, `.js`, `.json`, `.md`, or any tracked file.
2. **No `.env` files in git.** `.env`, `.env.local`, `.env.production` are gitignored. Only `.env.example` with placeholder values may be committed.
3. **API keys are user-supplied, in-memory only.** The BYOK (Bring Your Own Key) feature stores API keys in browser memory — never in localStorage, IndexedDB, or any persistent store.
4. **No telemetry, no logging, no uploads.** The app makes zero external network requests except to user-configured LLM endpoints (Ollama localhost or user-supplied OpenAI-compatible URLs).

### BYOK (Bring Your Own Key) Risk

When using the OpenAI-compatible provider:
- Your API key is entered in the browser and held **in memory only**.
- Browser-side keys are **not equivalent to server-protected secrets** — they are visible in browser devtools memory.
- Use **limited-scope keys** with spend caps where available.
- Do **not** use a key that grants access to sensitive resources beyond LLM inference.
- If your key is compromised, rotate it immediately with your provider.

### Pre-Push Checklist

Before pushing to a public remote, run:

```bash
npm run audit:secrets
```

This scans the repo for:
- `sk-` (OpenAI-style key prefixes)
- `Bearer ` (auth headers)
- `PRIVATE KEY` / `BEGIN RSA PRIVATE KEY`
- `mnemonic` / `seed phrase`
- `api_key` / `PRIVATE_KEY`
- `0x` hex patterns in suspicious contexts

### If Secrets Are Found

1. **Remove them immediately** from all tracked files.
2. **Rotate the key** with your provider — a committed key is a compromised key.
3. **Clean git history** using `git filter-branch` or `git rebase` before pushing.
4. Enable **GitHub secret scanning** on the repository.

### GitHub Secret Scanning

GitHub automatically scans public repositories for known secret patterns. Enable it:
- Go to **Settings → Code security → Secret scanning**
- Enable "Push protection" to block secrets before they reach the remote.

### Reporting

If you discover a security issue, open a GitHub issue or contact the maintainers directly. Do not post secrets publicly.

## Release Posture

- ✅ Zero known secrets in the repository
- ✅ Zero telemetry, analytics, or remote logging
- ✅ Zero required backend or account
- ✅ Ollama/local AI is the privacy-first default
- ✅ BYOK providers are opt-in only with clear warnings
- ✅ API key default is memory-only (lost on refresh)
- ✅ All AI prompts are sent to user-configured endpoints only
- ✅ `npm run audit:secrets` scans for credentials before push

See `docs/PRIVACY.md` for the full privacy model.
