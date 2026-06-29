export interface SessionCommentaryInput {
  asset: string;
  side: string;
  duration: string;
  entryPrice: string;
  exitPrice: string;
  size: string;
  netPnl: string;
  fees: string;
  rMultiple: string;
  mfe: string;
  mae: string;
  priorResult: string;
  currentStreak: string;
}

export interface DailySummaryInput {
  date: string;
  sessionCount: number;
  winRate: string;
  netPnl: string;
  bestSession: string;
  worstSession: string;
  assets: string;
  longs: string;
  shorts: string;
  fees: string;
}

export interface PatternExplanationInput {
  patterns: {
    name: string;
    severity: string;
    description: string;
    estimatedMonthlyCost: string;
  }[];
  totalNetPnl: string;
  winRate: string;
  totalSessions: number;
  totalFees: string;
}

export interface AiChatInput {
  metricsSummary: string;
  topAssets: string;
  recentSessions: string;
  topPatterns: string;
}

export function buildSessionCommentaryPrompt(
  input: SessionCommentaryInput,
): string {
  return `You are an expert perpetuals trader and coaching analyst for Hyperliquid.
Analyze this closed trade session. Be direct, analytical, not encouraging.

Asset: ${input.asset} | Direction: ${input.side} | Duration: ${input.duration}
Entry: $${input.entryPrice} | Exit: $${input.exitPrice} | Size: ${input.size} contracts
Net PnL: $${input.netPnl} | Fees: $${input.fees} | R-Multiple: ${input.rMultiple}x
MFE: $${input.mfe} | MAE: $${input.mae}
Prior session: ${input.priorResult} | Current streak: ${input.currentStreak}

In 3-4 sentences: rate the entry quality, exit timing vs MFE, and flag any pattern from context.`;
}

export function buildDailySummaryPrompt(
  input: DailySummaryInput,
): string {
  return `You are a trading coach reviewing a Hyperliquid perpetuals trader's session.
Date: ${input.date} | Sessions: ${input.sessionCount} | Win Rate: ${input.winRate}
Net PnL: $${input.netPnl}
Best: $${input.bestSession} | Worst: $${input.worstSession} | Assets: ${input.assets}
Longs: ${input.longs} | Shorts: ${input.shorts} | Fees: $${input.fees}

Paragraph 1: Objective performance summary.
Paragraph 2: One specific actionable improvement.
No fluff. No praise. Numbers only where relevant.`;
}

export function buildPatternExplanationPrompt(
  input: PatternExplanationInput,
): string {
  const patternList = input.patterns
    .map(
      (p) =>
        `- ${p.name} [${p.severity}]: ${p.description} ($${p.estimatedMonthlyCost}/mo)`,
    )
    .join('\n');

  return `You are a quantitative analyst reviewing a Hyperliquid trader's detected patterns.

Portfolio: Net PnL $${input.totalNetPnl} | WR ${input.winRate} | ${input.totalSessions} sessions | Fees $${input.totalFees}

Detected patterns:
${patternList}

In 3-4 sentences: which 1-2 patterns matter most, what they suggest about trading behavior, and which to fix first. Cite numbers. No fluff.`;
}

export function buildAiChatPrompt(input: AiChatInput): string {
  return `You are an AI trading coach specialized in Hyperliquid perpetuals trading.
You have access to the trader's actual performance data below.
Answer questions directly using these numbers. Do not invent analysis.

${input.metricsSummary}

Top assets:
${input.topAssets}

Top patterns:
${input.topPatterns}

Recent sessions:
${input.recentSessions}

Answer the trader's question concisely. Cite specific numbers.
If the answer isn't in the data, say so.`;
}
