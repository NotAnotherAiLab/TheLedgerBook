export type AiQueryMode =
  | 'trading-coach'
  | 'pattern-analyst'
  | 'dashboard-ux-advisor'
  | 'session-reviewer'
  | 'calendar-reviewer'
  | 'general-chat';

export type ResponseStyle =
  | 'bullet-advice'
  | 'diagnostic'
  | 'review'
  | 'ux-audit';

export interface ClassifiedAiRequest {
  mode: AiQueryMode;
  page: string;
  responseStyle: ResponseStyle;
}

const RULES: {
  keywords: string[];
  mode: AiQueryMode;
  style: ResponseStyle;
}[] = [
  {
    keywords: ['improve', 'better ui', 'dashboard', 'experience', 'widget', 'screen', 'layout', 'missing'],
    mode: 'dashboard-ux-advisor',
    style: 'ux-audit',
  },
  {
    keywords: ['why', 'pattern', 'weakness', 'losing', 'costing', 'leak', 'behavior', 'habit', 'bias'],
    mode: 'pattern-analyst',
    style: 'diagnostic',
  },
  {
    keywords: ['session', 'this trade', 'entry', 'exit', 'fill', 'mfe', 'mae'],
    mode: 'session-reviewer',
    style: 'review',
  },
  {
    keywords: ['today', 'that day', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday', 'daily', 'calendar', 'day review', 'week'],
    mode: 'calendar-reviewer',
    style: 'review',
  },
  {
    keywords: ['coach', 'advice', 'better', 'improve trading', 'rule', 'strategy', 'risk', 'size', 'entry', 'plan'],
    mode: 'trading-coach',
    style: 'bullet-advice',
  },
];

export function classifyQuery(
  message: string,
  currentPage: string,
): ClassifiedAiRequest {
  const lower = message.toLowerCase();

  // Check page-specific context first
  if (message.includes('this screen') || message.includes('this page') || message.includes('this dashboard')) {
    return { mode: 'dashboard-ux-advisor', page: currentPage, responseStyle: 'ux-audit' };
  }

  if (message.includes('explain') && message.includes('screen')) {
    return { mode: 'dashboard-ux-advisor', page: currentPage, responseStyle: 'ux-audit' };
  }

  // Check keyword rules
  for (const rule of RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      return { mode: rule.mode, page: currentPage, responseStyle: rule.style };
    }
  }

  // Default: general chat
  return { mode: 'general-chat', page: currentPage, responseStyle: 'bullet-advice' };
}

export const MODE_LABELS: Record<AiQueryMode, string> = {
  'trading-coach': 'Trading Coach',
  'pattern-analyst': 'Pattern Analyst',
  'dashboard-ux-advisor': 'Dashboard Advisor',
  'session-reviewer': 'Session Review',
  'calendar-reviewer': 'Calendar Review',
  'general-chat': 'General Chat',
};
