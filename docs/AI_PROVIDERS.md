# AI Provider Support Matrix — TheLedgerBook

> Last updated: June 2026 | Phase 6B

## Provider Summary

| Provider | Status | Integration | Key Required | Tested |
|---|---|---|---|---|
| **Ollama** | ✅ Supported | Native provider | No | ✅ Live |
| **DeepSeek** | ✅ Supported | OpenAI-compatible preset | Yes | ✅ Structurally verified |
| **OpenAI** | ✅ Supported | OpenAI-compatible preset | Yes | ✅ Structurally verified |
| **Anthropic** | ✅ Supported | Native provider (Messages API) | Yes | ✅ Structurally verified |
| **Google Gemini** | ⚠️ Experimental | OpenAI-compatible preset | Yes | ⚠️ Compatibility-mode |
| **OpenRouter** | ✅ Supported | OpenAI-compatible preset | Yes | ✅ Structurally verified |
| **Groq** | ⚠️ Unverified | Custom OpenAI-compatible | Yes | ❌ Not tested |
| **Together AI** | ⚠️ Unverified | Custom OpenAI-compatible | Yes | ❌ Not tested |
| **Mistral API** | ⚠️ Unverified | Custom OpenAI-compatible | Yes | ❌ Not tested |
| **xAI (Grok)** | ⚠️ Unverified | Custom OpenAI-compatible | Yes | ❌ Not tested |
| **Custom** | ✅ Supported | OpenAI-compatible (user-configured) | Yes | N/A |

## Per-Provider Details

### Ollama (Default)
- **Mode:** Local — no API key, no network calls beyond localhost
- **Base URL:** `http://localhost:11434`
- **Model:** Any model pulled locally (llama3, mistral, etc.)
- **Setup:** `ollama serve && ollama pull llama3`
- **No API key needed**

### DeepSeek
- **Mode:** BYOK via OpenAI-compatible endpoint
- **Base URL:** `https://api.deepseek.com/v1`
- **Models:** `deepseek-chat`, `deepseek-reasoner`
- **Auth:** `Authorization: Bearer <api_key>`
- **Get API key:** https://platform.deepseek.com/api_keys

### OpenAI
- **Mode:** BYOK via official endpoint
- **Base URL:** `https://api.openai.com/v1`
- **Models:** `gpt-4o-mini`, `gpt-4o`, `gpt-3.5-turbo`
- **Auth:** `Authorization: Bearer <api_key>`
- **Get API key:** https://platform.openai.com/api-keys

### Anthropic
- **Mode:** BYOK via native Messages API
- **Base URL:** `https://api.anthropic.com/v1`
- **Models:** `claude-3-5-sonnet-latest`, `claude-3-opus-latest`
- **Auth:** `x-api-key: <api_key>` header
- **Get API key:** https://console.anthropic.com/
- **Note:** Uses Anthropic's native `/messages` endpoint, not OpenAI compatibility

### Google Gemini
- **Mode:** BYOK via OpenAI-compatible mode
- **Base URL:** `https://generativelanguage.googleapis.com/v1beta/openai`
- **Models:** `gemini-2.0-flash`, `gemini-1.5-pro`
- **Auth:** `Authorization: Bearer <api_key>`
- **Get API key:** https://aistudio.google.com/apikey
- **Note:** Requires OpenAI compatibility mode. Test with your endpoint before relying on it.

### OpenRouter
- **Mode:** BYOK via multi-provider gateway
- **Base URL:** `https://openrouter.ai/api/v1`
- **Models:** `openai/gpt-4o-mini`, `anthropic/claude-3-5-sonnet`, `deepseek/deepseek-chat`, etc.
- **Auth:** `Authorization: Bearer <api_key>`
- **Get API key:** https://openrouter.ai/keys

### Custom OpenAI-Compatible
- **Mode:** BYOK with user-configured base URL and model
- **Base URL:** Any OpenAI-compatible endpoint
- **Model:** Any model supported by the endpoint
- **Auth:** `Authorization: Bearer <api_key>`
- **Use for:** Groq, Together, Mistral, xAI, self-hosted gateways

## Configuration in App

1. Go to **Settings → AI Provider Configuration**
2. Select provider preset from dropdown
3. Preset auto-fills base URL and default model
4. Enter API key (if required) — **in-memory only, never persisted**
5. Click **Test Connection**
6. Status shows CONNECTED if successful

## Security Notes

- All BYOK providers store API keys **in memory only** — never in localStorage, IndexedDB, or any file
- API keys are sent only to the configured provider endpoint
- No telemetry, no logging, no external calls beyond the provider
- See `docs/SECURITY.md` for full security policy
- Run `npm run audit:secrets` before pushing to public repos
