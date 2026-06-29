# Privacy — TheLedgerBook

> Last updated: June 2026

## Summary

TheLedgerBook is a **local-first, privacy-respecting** trade analytics dashboard. No data leaves your machine unless you explicitly choose to send it to a configured AI provider.

## Data That Stays Local

- **Trade history:** Imported from your CSV file. Stored in your browser's IndexedDB. Never uploaded.
- **Analytics, sessions, metrics:** All computed locally in your browser.
- **Session annotations:** Tags and notes you add. Stored in local IndexedDB.
- **Workspace metadata:** Dataset name, import timestamp, counts. Local only.
- **App settings:** Provider type, model name, response depth, UI preferences. Stored in localStorage (no credentials).

## Data That May Leave Your Machine

### If you use Ollama (default)
- Prompts are sent to `http://localhost:11434` — your local machine. **Nothing leaves your computer.**

### If you use a BYOK provider (DeepSeek, OpenAI, Anthropic, Gemini, OpenRouter, etc.)
- The prompt (including trade metrics, session summaries, and your message) is sent to the provider's API endpoint.
- Your **API key** is sent as an auth header to that endpoint.
- The provider may log or process prompts according to their own privacy policy.
- **You are responsible for reviewing your provider's data handling policies.**

### What we do NOT do
- No telemetry
- No analytics
- No error reporting to third parties
- No hidden uploads
- No account creation
- No backend server
- No tracking

## API Key Storage

| Mode | Behavior |
|---|---|
| **Memory only (default)** | Key stored in JavaScript memory. Lost on page refresh/tab close. |
| **Session only** | Stored in `sessionStorage`. Survives tab reload. Cleared when browser session ends. |
| **Remember on this device** | Stored in `localStorage`. Survives browser restart. 30-day TTL. |

**Warning:** Browser storage is less secure than server-side secret management. Use low-privilege, spend-limited keys. Never use high-privilege credentials in a browser app.

## How to Clear Local Data

1. Open **Settings** → **Data Status**
2. Click **Clear Workspace** to remove all imported trades, sessions, and annotations
3. To also clear stored API keys: open **Settings** → **Key Persistence** → **Forget stored key**
4. To clear ALL browser data for this app: open browser DevTools → Application → Clear site data

## Local Storage Details

| Storage | What | Why |
|---|---|---|
| IndexedDB | Trades, sessions, annotations | Persistent local database |
| localStorage | App settings (provider, model, depth, glow) | Survives refresh |
| localStorage | API key (device mode only, opt-in) | Convenience, with warning |
| sessionStorage | API key (session mode only) | Tab-lifetime persistence |
| Memory | API key (default mode) | Most secure |

## Third-Party Dependencies

- **Recharts, TanStack Table, Dexie, PapaParse, Zustand, React Router, Lucide Icons, Framer Motion** — all run locally in your browser. No data sent to their servers.
- **AI providers** — only called when you explicitly configure them and trigger an AI action.

## Questions

Open a GitHub issue. We'll update this document as needed.
