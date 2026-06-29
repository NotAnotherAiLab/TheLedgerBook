# AI_ENGINE.md — TheLedgerBook

> Version: 1.0.0 | Owner: TheLedgerBook Team | Last Updated: 2026-06-29

## Overview

TheLedgerBook integrates with a **local Ollama instance** for AI-powered trade commentary, pattern detection, and natural language Q&A. All AI features are **strictly optional** — the application is 100% functional without Ollama running.

## Architecture

```
┌──────────────────────────────────────┐
│           TheLedgerBook (Browser)      │
│                                       │
│  ┌─────────┐    ┌──────────────────┐  │
│  │ AI Chat │    │ Session Review   │  │
│  │   UI    │    │   Components     │  │
│  └────┬────┘    └────────┬─────────┘  │
│       │                  │            │
│  ┌────┴──────────────────┴──────────┐ │
│  │         ai/client.ts             │ │
│  │   HTTP POST to Ollama API        │ │
│  └───────────────┬──────────────────┘ │
└──────────────────┼────────────────────┘
                   │ HTTP (localhost)
                   ▼
┌──────────────────────────────────────┐
│         Ollama (User's Machine)       │
│                                       │
│  Default endpoint: localhost:11434    │
│  Default model: llama3                │
│  API: /api/generate (completions)     │
└──────────────────────────────────────┘
```

## Design Principles

1. **All AI is optional.** When Ollama is offline, AI panels show a soft "Connect Ollama to unlock AI commentary" state — no errors, no broken UI.
2. **Data never leaves the machine.** All prompts are constructed locally. Only prompt text and context data are sent to localhost Ollama. No external API calls.
3. **User controls the model.** Model name is configurable in Settings. Ollama endpoint is configurable.
4. **AI is lazy.** Commentary is generated on demand, not pre-computed. User clicks "Generate" per session.
5. **AI is cached.** Generated commentary is persisted in IndexedDB. User can regenerate at any time.
6. **Prompts are deterministic.** Prompt templates are static TypeScript strings with variable interpolation. No dynamic prompt engineering at runtime.

---

## Ollama HTTP Client

### Configuration

```typescript
// ai/client.ts

interface OllamaConfig {
  endpoint: string;      // Default: 'http://localhost:11434'
  model: string;         // Default: 'llama3'
  temperature: number;   // Default: 0.7, range: 0.0-2.0
  timeout: number;       // Default: 30000 (30 seconds)
}

interface OllamaGenerateRequest {
  model: string;
  prompt: string;
  stream: false;
  options: {
    temperature: number;
    num_predict: number;   // Max tokens to generate
    stop: string[];        // Stop sequences
  };
}

interface OllamaGenerateResponse {
  model: string;
  created_at: string;
  response: string;
  done: boolean;
  total_duration: number;
  load_duration: number;
  prompt_eval_count: number;
  eval_count: number;
}
```

### Client Implementation

```typescript
// ai/client.ts

class OllamaClient {
  private config: OllamaConfig;

  constructor(config: OllamaConfig) {
    this.config = config;
  }

  async generate(prompt: string, maxTokens: number = 512): Promise<string> {
    const response = await fetch(`${this.config.endpoint}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.config.model,
        prompt,
        stream: false,
        options: {
          temperature: this.config.temperature,
          num_predict: maxTokens,
          stop: ['\n\n\n'],  // Triple newline = end of generation
        },
      }),
      signal: AbortSignal.timeout(this.config.timeout),
    });

    if (!response.ok) {
      throw new OllamaError(
        `Ollama returned ${response.status}: ${response.statusText}`,
        response.status
      );
    }

    const data: OllamaGenerateResponse = await response.json();
    return data.response.trim();
  }

  async testConnection(): Promise<{ connected: boolean; model: string; error?: string }> {
    try {
      const response = await fetch(`${this.config.endpoint}/api/tags`, {
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const models = data.models?.map((m: { name: string }) => m.name) || [];
      const hasModel = models.includes(this.config.model) ||
                       models.includes(`${this.config.model}:latest`);
      return {
        connected: true,
        model: hasModel ? this.config.model : `${this.config.model} (not found — available: ${models.join(', ')})`,
      };
    } catch (err) {
      return {
        connected: false,
        model: this.config.model,
        error: err instanceof Error ? err.message : 'Unknown error',
      };
    }
  }
}
```

---

## Prompt Templates

All prompts are defined in `src/ai/prompts.ts` as functions that accept typed parameters and return formatted prompt strings.

### Session Commentary Prompt

```typescript
// ai/prompts.ts

function sessionCommentaryPrompt(session: TradeSession, context: SessionContext): string {
  return `You are an expert perpetuals trader and coaching analyst for Hyperliquid.
Analyze this closed trade session. Be direct, analytical, not encouraging.

Asset: ${session.asset} | Direction: ${session.side} | Duration: ${formatDuration(session.duration)}
Entry: $${session.openPrice.toFixed(2)} | Exit: $${session.closePrice?.toFixed(2) ?? 'OPEN'} | Size: ${session.size} contracts
Net PnL: $${session.netPnl.toFixed(2)} USDC | Fees: $${session.totalFees.toFixed(2)} USDC | R-Multiple: ${session.rMultiple.toFixed(1)}x
MFE: $${session.maxFavorableExcursion.toFixed(2)} | MAE: $${session.maxAdverseExcursion.toFixed(2)}
Prior session: ${context.priorSessionResult} | Current streak: ${context.currentStreak} ${context.currentStreakType}

In 3-4 sentences: rate the entry quality, exit timing vs MFE, and flag any pattern from context.`;
}

interface SessionContext {
  priorSessionResult: string;        // e.g. "Won +$42.30" or "Lost -$15.00"
  currentStreak: number;
  currentStreakType: 'win' | 'loss' | 'none';
  timeOfDay: string;                 // e.g. "14:30 UTC"
  weeklyPnL: string;                 // e.g. "+$234.50 this week"
}
```

### Daily Summary Prompt

```typescript
function dailySummaryPrompt(date: string, stats: DailySummaryStats): string {
  return `You are a trading coach reviewing a Hyperliquid perpetuals trader's session.
Date: ${date} | Sessions: ${stats.sessionCount} | Win Rate: ${stats.winRate.toFixed(1)}%
Net PnL: $${stats.netPnl.toFixed(2)}
Best: $${stats.best.toFixed(2)} | Worst: $${stats.worst.toFixed(2)} | Assets: ${stats.assets.join(', ')}
Longs: ${stats.longCount} (${stats.longWR.toFixed(1)}% WR) | Shorts: ${stats.shortCount} (${stats.shortWR.toFixed(1)}% WR)
Fees: $${stats.fees.toFixed(2)}

Paragraph 1: Objective performance summary.
Paragraph 2: One specific actionable improvement.
No fluff. No praise. Numbers only where relevant.`;
}

interface DailySummaryStats {
  sessionCount: number;
  winRate: number;
  netPnl: number;
  best: number;
  worst: number;
  assets: string[];
  longCount: number;
  longWR: number;
  shortCount: number;
  shortWR: number;
  fees: number;
}
```

### Pattern Detection Prompt (LLM-Enhanced)

```typescript
function patternDetectionPrompt(patterns: PatternDetectionResult[], stats: string): string {
  return `You are a quantitative analyst reviewing a Hyperliquid trader's rolling 30-session data.

Detected patterns:
${stats}

Identify the single most impactful behavioral pattern. Cite specific numbers.
Format: PATTERN: [description] | IMPACT: [estimated monthly USDC cost/gain]`;
}
```

### AI Chat System Prompt

```typescript
function chatSystemPrompt(contextData: ChatContextData): string {
  return `You are an AI trading coach specialized in Hyperliquid perpetuals trading.
You have access to the trader's complete trade history, session data, and performance metrics.

When answering questions:
- Be direct and data-driven. Cite specific numbers from the trader's history.
- Do not give generic trading advice. Reference the trader's actual patterns.
- If the data shows a clear edge or leak, point it out specifically.
- Never recommend increasing risk. Never suggest martingale or rescue strategies.
- If asked about a strategy you can't verify with data, say so.

Trader context:
- Total sessions: ${contextData.totalSessions}
- Win rate: ${contextData.winRate.toFixed(1)}%
- Net PnL: $${contextData.totalNetPnl.toFixed(2)}
- Best asset: ${contextData.bestAsset} ($${contextData.bestAssetPnl.toFixed(2)})
- Worst asset: ${contextData.worstAsset} ($${contextData.worstAssetPnl.toFixed(2)})
- Long/Short split: ${contextData.longPct.toFixed(0)}% long, ${contextData.shortPct.toFixed(0)}% short
- Recent streak: ${contextData.currentStreak} ${contextData.currentStreakType}s in a row
- Max drawdown: $${contextData.maxDrawdown.toFixed(2)}
- Top detected patterns: ${contextData.topPatterns.join(', ')}

Trade data (last 50 sessions):
${contextData.recentSessionsJson}

Answer the trader's question concisely. Use specific numbers from their history.`;
}
```

---

## 8 Heuristic Pattern Detectors (Client-Side)

All detectors run in pure TypeScript — no LLM required. Each returns a `PatternDetectionResult`.

```typescript
// ai/detectors.ts

interface PatternDetectionResult {
  name: string;
  severity: 'critical' | 'warning' | 'info';
  description: string;
  affectedSessionIds: string[];
  estimatedMonthlyCost: number;
  confidence: number;  // 0-1
}
```

### 1. Revenge Trade Detector

```typescript
function detectRevengeTrading(sessions: TradeSession[]): PatternDetectionResult {
  // Logic: Find sessions opened within 5 minutes of a loss > 1.5x avg loss
  const avgLoss = averageLoss(sessions);
  const threshold = avgLoss * 1.5;

  const revengeSessions = sessions.filter((session, i) => {
    if (i === 0) return false; // First session can't be revenge
    const prevSession = sessions[i - 1];
    if (prevSession.netPnl >= 0) return false; // Previous was not a loss
    if (Math.abs(prevSession.netPnl) < threshold) return false; // Loss not big enough

    const timeSinceLoss = session.openTime.getTime() - (prevSession.closeTime?.getTime() ?? prevSession.openTime.getTime());
    return timeSinceLoss < 5 * 60 * 1000; // Within 5 minutes
  });

  const uniqueRevengeSessions = [...new Set(revengeSessions)];

  // Est. cost: sum of revenge session losses + 50% (tilt multiplier)
  const estimatedCost = uniqueRevengeSessions
    .filter(s => s.netPnl < 0)
    .reduce((sum, s) => sum + Math.abs(s.netPnl), 0) * 1.5;

  return {
    name: 'Revenge Trading',
    severity: uniqueRevengeSessions.length > 5 ? 'critical' : 'warning',
    description: `${uniqueRevengeSessions.length} sessions opened within 5min of a significant loss (${formatCurrency(avgLoss)}x1.5 threshold). These sessions lost ${formatCurrency(estimatedCost / 1.5)} total.`,
    affectedSessionIds: uniqueRevengeSessions.map(s => s.sessionId),
    estimatedMonthlyCost: estimatedCost,
    confidence: Math.min(uniqueRevengeSessions.length / 10, 1),
  };
}
```

### 2. Overtrading Detector

```typescript
function detectOvertrading(sessions: TradeSession[]): PatternDetectionResult {
  // Group by date, find days with >150% of average daily session count
  const byDate = groupBy(sessions, s => formatDate(s.openTime));
  const dailyAverages = Object.values(byDate).map(sessions => sessions.length);
  const avg = dailyAverages.reduce((a, b) => a + b, 0) / dailyAverages.length;
  const threshold = avg * 1.5;

  const overtradingDays = Object.entries(byDate)
    .filter(([_, sessions]) => sessions.length > threshold);

  const affectedSessions = overtradingDays.flatMap(([_, s]) => s);
  // Losses on overtrading days
  const estimatedCost = Math.abs(
    affectedSessions.filter(s => s.netPnl < 0).reduce((sum, s) => sum + s.netPnl, 0)
  );

  return {
    name: 'Overtrading',
    severity: overtradingDays.length > 10 ? 'critical' : 'warning',
    description: `${overtradingDays.length} days exceeded 150% of your average session count (${avg.toFixed(0)} → ${threshold.toFixed(0)}). Performance on these days: ${formatCurrency(estimatedCost)} worse.`,
    affectedSessionIds: affectedSessions.map(s => s.sessionId),
    estimatedMonthlyCost: estimatedCost,
    confidence: Math.min(overtradingDays.length / 5, 1),
  };
}
```

### 3. Late-Day Fade Detector

```typescript
function detectLateDayFade(sessions: TradeSession[]): PatternDetectionResult {
  const morningSessions = sessions.filter(s => s.openTime.getUTCHours() < 15);
  const afternoonSessions = sessions.filter(s => s.openTime.getUTCHours() >= 15);

  const morningWR = winRate(morningSessions);
  const afternoonWR = winRate(afternoonSessions);
  const wrDrop = morningWR - afternoonWR;

  if (wrDrop < 0.20) {
    return { /* no pattern detected */ };
  }

  const estimatedCost = afternoonSessions
    .filter(s => s.netPnl < 0)
    .reduce((sum, s) => sum + Math.abs(s.netPnl), 0);

  return {
    name: 'Late-Day Fade',
    severity: wrDrop > 0.30 ? 'critical' : 'warning',
    description: `Win rate drops from ${(morningWR * 100).toFixed(1)}% (before 15:00) to ${(afternoonWR * 100).toFixed(1)}% (after 15:00) — a ${(wrDrop * 100).toFixed(1)}% decline.`,
    affectedSessionIds: afternoonSessions.map(s => s.sessionId),
    estimatedMonthlyCost: estimatedCost,
    confidence: Math.min((morningSessions.length + afternoonSessions.length) / 100, 1),
  };
}
```

### 4. Size Creep Detector

```typescript
function detectSizeCreep(sessions: TradeSession[]): PatternDetectionResult {
  // Find consecutive losses where notional increases each time
  const creepChains: TradeSession[][] = [];
  let currentChain: TradeSession[] = [];

  for (const session of sessions) {
    if (session.netPnl < 0) {
      if (currentChain.length === 0 ||
          session.totalNotional > currentChain[currentChain.length - 1].totalNotional) {
        currentChain.push(session);
      } else {
        if (currentChain.length >= 3) creepChains.push([...currentChain]);
        currentChain = [session];
      }
    } else {
      if (currentChain.length >= 3) creepChains.push([...currentChain]);
      currentChain = [];
    }
  }

  const allCreepSessions = creepChains.flat();
  const estimatedCost = allCreepSessions
    .reduce((sum, s) => sum + Math.abs(s.netPnl), 0);

  return {
    name: 'Size Creep',
    severity: creepChains.length > 3 ? 'critical' : 'warning',
    description: `${creepChains.length} chains of ${creepChains.map(c => c.length).join('/')} consecutive losses with increasing position size.`,
    affectedSessionIds: allCreepSessions.map(s => s.sessionId),
    estimatedMonthlyCost: estimatedCost,
    confidence: Math.min(creepChains.length / 5, 1),
  };
}
```

### 5. Early Exit Detector

```typescript
function detectEarlyExit(sessions: TradeSession[]): PatternDetectionResult {
  // Sessions where MFE is significantly larger than actual PnL
  const earlyExits = sessions.filter(s =>
    s.maxFavorableExcursion > 0 &&
    s.netPnl > 0 &&
    s.maxFavorableExcursion / s.netPnl > 2.0
  );

  // Est. cost: MFE - actual PnL for these sessions
  const missedProfit = earlyExits.reduce(
    (sum, s) => sum + (s.maxFavorableExcursion - s.netPnl), 0
  );

  return {
    name: 'Early Exit (Premature Profit-Taking)',
    severity: missedProfit > 500 ? 'critical' : 'warning',
    description: `${earlyExits.length} winning sessions where you exited with less than half the available profit. MFE averaged ${(earlyExits.reduce((a, s) => a + s.maxFavorableExcursion/s.netPnl, 0) / earlyExits.length).toFixed(1)}x actual PnL.`,
    affectedSessionIds: earlyExits.map(s => s.sessionId),
    estimatedMonthlyCost: missedProfit,
    confidence: Math.min(earlyExits.length / 15, 1),
  };
}
```

### 6. Winner Cutting Detector

```typescript
function detectWinnerCutting(sessions: TradeSession[]): PatternDetectionResult {
  const winners = sessions.filter(s => s.netPnl > 0);
  const losers = sessions.filter(s => s.netPnl < 0);

  const avgWin = winners.reduce((sum, s) => sum + s.netPnl, 0) / winners.length;
  const avgLoss = Math.abs(losers.reduce((sum, s) => sum + s.netPnl, 0) / losers.length);

  // Problem: average win is smaller than average loss
  if (avgWin >= avgLoss) {
    return { /* no pattern */ };
  }

  const estimatedCost = (avgLoss - avgWin) * losers.length;

  return {
    name: 'Winner Cutting / Loser Holding',
    severity: avgLoss / avgWin > 2 ? 'critical' : 'warning',
    description: `Average win: ${formatCurrency(avgWin)} | Average loss: ${formatCurrency(avgLoss)}. You're cutting winners at ${(avgWin/avgLoss*100).toFixed(0)}% of your average loss size.`,
    affectedSessionIds: [...winners.map(s => s.sessionId), ...losers.map(s => s.sessionId)],
    estimatedMonthlyCost: estimatedCost,
    confidence: Math.min((winners.length + losers.length) / 40, 1),
  };
}
```

### 7. Asset Bias Detector

```typescript
function detectAssetBias(sessions: TradeSession[]): PatternDetectionResult {
  // Per asset: find divergence between long and short win rates
  const biases: { asset: string; longWR: number; shortWR: number; divergence: number }[] = [];

  const assets = [...new Set(sessions.map(s => s.asset))];
  for (const asset of assets) {
    const assetSessions = sessions.filter(s => s.asset === asset);
    const longs = assetSessions.filter(s => s.side === 'long');
    const shorts = assetSessions.filter(s => s.side === 'short');

    if (longs.length < 5 || shorts.length < 5) continue;

    const longWR = longs.filter(s => s.netPnl > 0).length / longs.length;
    const shortWR = shorts.filter(s => s.netPnl > 0).length / shorts.length;
    const divergence = Math.abs(longWR - shortWR);

    if (divergence > 0.20) {
      biases.push({ asset, longWR, shortWR, divergence });
    }
  }

  if (biases.length === 0) return { /* no pattern */ };

  const topBias = biases.sort((a, b) => b.divergence - a.divergence)[0];
  const direction = topBias.longWR > topBias.shortWR ? 'long' : 'short';
  const worseDirection = direction === 'long' ? 'short' : 'long';

  return {
    name: `Asset Bias: ${topBias.asset}`,
    severity: topBias.divergence > 0.40 ? 'critical' : 'warning',
    description: `On ${topBias.asset}: ${direction}s win ${(Math.max(topBias.longWR, topBias.shortWR)*100).toFixed(0)}% vs ${worseDirection}s win ${(Math.min(topBias.longWR, topBias.shortWR)*100).toFixed(0)}%. Consider sticking to ${direction}s only.`,
    affectedSessionIds: sessions.filter(s => s.asset === topBias.asset).map(s => s.sessionId),
    estimatedMonthlyCost: 0, // Not directly quantifiable
    confidence: Math.min((topBias.longWR + topBias.shortWR) / 2, 1),
  };
}
```

### 8. Fee Drag Detector

```typescript
function detectFeeDrag(sessions: TradeSession[]): PatternDetectionResult {
  const totalGrossPnL = sessions.reduce((sum, s) => sum + s.grossPnl, 0);
  const totalFees = sessions.reduce((sum, s) => sum + s.totalFees, 0);

  const feeRatio = totalGrossPnL > 0 ? totalFees / totalGrossPnL : 0;

  if (feeRatio < 0.15) {
    return { /* no problem */ };
  }

  return {
    name: 'Fee Drag',
    severity: feeRatio > 0.25 ? 'critical' : 'warning',
    description: `Fees consume ${(feeRatio * 100).toFixed(1)}% of your gross PnL (${formatCurrency(totalFees)} in fees vs ${formatCurrency(totalGrossPnL)} gross). Consider fewer, higher-conviction trades.`,
    affectedSessionIds: sessions.map(s => s.sessionId),
    estimatedMonthlyCost: totalFees * 0.3, // 30% of fees are avoidable
    confidence: Math.min(sessions.length / 100, 1),
  };
}
```

### Master Detector Function

```typescript
function runAllDetectors(sessions: TradeSession[]): PatternDetectionResult[] {
  const detectors = [
    detectRevengeTrading,
    detectOvertrading,
    detectLateDayFade,
    detectSizeCreep,
    detectEarlyExit,
    detectWinnerCutting,
    detectAssetBias,
    detectFeeDrag,
  ];

  return detectors
    .map(detect => detect(sessions))
    .filter(result => result.affectedSessionIds.length > 0)
    .sort((a, b) => {
      const severityOrder = { critical: 0, warning: 1, info: 2 };
      return severityOrder[a.severity] - severityOrder[b.severity];
    });
}
```

---

## AI Chat Implementation

### Context Builder

The AI Chat feature requires building a comprehensive context object from the user's trade data:

```typescript
// ai/context.ts

function buildChatContext(
  sessions: TradeSession[],
  metrics: PortfolioMetrics,
  patterns: PatternDetectionResult[]
): ChatContextData {
  // Sort sessions by recency
  const recentSessions = [...sessions]
    .sort((a, b) => b.openTime.getTime() - a.openTime.getTime())
    .slice(0, 50);

  // Compute summary stats
  const longSessions = sessions.filter(s => s.side === 'long');
  const shortSessions = sessions.filter(s => s.side === 'short');
  const assetPnl = Object.entries(metrics.assetBreakdown)
    .sort(([, a], [, b]) => b.totalNetPnl - a.totalNetPnl);

  return {
    totalSessions: metrics.totalSessions,
    winRate: metrics.winRate,
    totalNetPnl: metrics.totalNetPnl,
    bestAsset: assetPnl[0]?.[0] ?? 'N/A',
    bestAssetPnl: assetPnl[0]?.[1].totalNetPnl ?? 0,
    worstAsset: assetPnl[assetPnl.length - 1]?.[0] ?? 'N/A',
    worstAssetPnl: assetPnl[assetPnl.length - 1]?.[1].totalNetPnl ?? 0,
    longPct: (longSessions.length / sessions.length) * 100,
    shortPct: (shortSessions.length / sessions.length) * 100,
    currentStreak: metrics.currentStreak,
    currentStreakType: metrics.currentStreakType,
    maxDrawdown: metrics.maxDrawdown,
    topPatterns: patterns.slice(0, 3).map(p => p.name),
    recentSessionsJson: JSON.stringify(recentSessions.map(s => ({
      asset: s.asset,
      side: s.side,
      netPnl: s.netPnl,
      duration: s.duration,
      rMultiple: s.rMultiple,
      openTime: s.openTime.toISOString(),
    }))),
  };
}
```

### Message History

```typescript
interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

// Stored in IndexedDB (aiChat table)
// Each conversation gets a conversationId
// Max history: 50 messages per conversation
// When limit reached, trim oldest messages (keep system prompt)
```

### Chat Flow

```
User types message
    ↓
Build full prompt: system prompt + history (last 20 messages) + user message
    ↓
POST to Ollama /api/generate
    ↓
Stream response (or single response if streaming not implemented yet)
    ↓
Append to chat history in IndexedDB
    ↓
Render message in chat UI
```

---

## Graceful Degradation States

### Ollama Offline

```
┌─────────────────────────────────────┐
│                                     │
│           ⬡ (dim cyan icon)         │
│                                     │
│   Connect Ollama to unlock          │
│   AI-powered trade commentary       │
│                                     │
│   [Open Settings → Ollama Config]   │
│                                     │
└─────────────────────────────────────┘
```

### Model Not Found

```
┌─────────────────────────────────────┐
│          ⚠ Model Not Found          │
│                                     │
│   Model "llama3" is not installed   │
│   in your Ollama instance.          │
│                                     │
│   Available models: llama2, mistral │
│                                     │
│   [Change Model in Settings]        │
└─────────────────────────────────────┘
```

### Generation Timeout

```
┌─────────────────────────────────────┐
│       ⏱ Generation Timed Out       │
│                                     │
│   Ollama took too long to respond.  │
│   Try a smaller/faster model or     │
│   reduce your prompt complexity.    │
│                                     │
│   [Retry]  [Change Settings]        │
└─────────────────────────────────────┘
```

### AI Features NOT Available Without Ollama

All heuristic detectors (Section 3) run client-side and work WITHOUT Ollama. Only these features require Ollama:
- Session commentary (per-session AI analysis text)
- Daily summary generation
- LLM-enhanced pattern analysis
- AI Chat (natural language Q&A)

---

## Performance Considerations

| Concern | Mitigation |
|---|---|
| Slow Ollama response | 30-second timeout. User can cancel. Show loading state. |
| Large context for chat | Limit to last 50 sessions (~2KB JSON). Trim chat history to 20 messages. |
| Token limits | Set `num_predict: 512` for commentary, 256 for summaries. |
| Consecutive calls | Debounce AI chat calls (500ms). One generation at a time per session row. |
| Cold model load | Ollama takes 5-15s for first call (model load). Show "Loading model..." state. |

---

## Testing the AI Layer

```typescript
// Test: Ollama connection
test('testConnection returns connected=true when Ollama is running')

// Test: Prompt template renders correct variables
test('sessionCommentaryPrompt includes all session fields')

// Test: Pattern detectors return expected results
test('revenge trading detector flags sessions within 5min of big loss')
test('fee drag detector triggers at >15% fee ratio')
test('early exit detector returns empty when no pattern exists')

// Test: Graceful degradation
test('AI panel shows offline state when Ollama unreachable')
test('commentary generation handles timeout gracefully')

// Test: Caching
test('commentary is cached in IndexedDB after generation')
test('regenerate replaces cached commentary')
```
