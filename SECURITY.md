# Security Policy

## Reporting a Vulnerability

If you discover a security issue, **do not** post it publicly in issues or discussions.

Instead, open a private security advisory on GitHub or contact the maintainers directly.

## What Qualifies

- Credentials accidentally committed to the repository
- Privacy leaks (data leaving the user's machine unexpectedly)
- BYOK key handling vulnerabilities
- Cross-site scripting or injection vectors
- Anything that violates the local-first privacy model

## What Does Not Qualify

- Feature requests
- UI bugs that don't affect security/privacy
- Ollama connection issues on the user's local machine

## Release Security Posture

- ✅ Zero known secrets in the repository
- ✅ Zero telemetry, analytics, or remote logging
- ✅ Ollama/local AI is the privacy-first default
- ✅ BYOK providers are opt-in only
- ✅ API key default is memory-only (lost on refresh)
- ✅ No hidden data exfiltration paths

## Audit

```bash
npm run audit:secrets
```

This scans the repository for common secret patterns before any push or release.

## Response

This is a volunteer-maintained open-source project. We'll respond to verified security issues as promptly as possible. For critical issues, expect acknowledgment within 72 hours.
