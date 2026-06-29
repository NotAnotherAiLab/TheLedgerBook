interface TagProps {
  children: string;
  tone?: 'default' | 'profit' | 'loss' | 'accent' | 'ai';
  size?: 'sm' | 'md';
}

const toneColors: Record<string, { border: string; color: string; bg: string }> = {
  default: {
    border: 'var(--border-panel)',
    color: 'var(--text-secondary)',
    bg: 'var(--bg-surface)',
  },
  profit: {
    border: 'var(--color-profit)',
    color: 'var(--color-profit)',
    bg: 'var(--color-profit-dim)',
  },
  loss: {
    border: 'var(--color-loss)',
    color: 'var(--color-loss)',
    bg: 'var(--color-loss-dim)',
  },
  accent: {
    border: 'var(--accent-primary)',
    color: 'var(--accent-primary)',
    bg: 'var(--accent-primary-glow)',
  },
  ai: {
    border: 'var(--accent-ai)',
    color: 'var(--accent-ai)',
    bg: 'var(--accent-ai-glow)',
  },
};

export default function Tag({ children, tone = 'default', size = 'sm' }: TagProps) {
  const c = toneColors[tone] ?? toneColors.default;

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: size === 'sm' ? '1px 6px' : '2px 8px',
        fontSize: size === 'sm' ? 10 : 11,
        fontFamily: 'var(--font-ui)',
        fontWeight: 600,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        border: `1px solid ${c.border}`,
        borderRadius: 'var(--radius-sm)',
        color: c.color,
        background: c.bg,
      }}
    >
      {children}
    </span>
  );
}
