import Tag from './Tag';

interface StatCardProps {
  label: string;
  value: string;
  tone?: 'default' | 'profit' | 'loss' | 'accent';
  subtitle?: string;
  tag?: string;
  tagTone?: 'default' | 'profit' | 'loss' | 'accent' | 'ai';
}

export default function StatCard({
  label,
  value,
  tone = 'default',
  subtitle,
  tag,
  tagTone = 'default',
}: StatCardProps) {
  const toneColor = {
    default: 'var(--text-primary)',
    profit: 'var(--color-profit)',
    loss: 'var(--color-loss)',
    accent: 'var(--accent-primary)',
  }[tone];

  return (
    <div className="hud-panel">
      <div
        className="hud-panel-content"
        style={{ padding: 'var(--space-4)', textAlign: 'center' }}
      >
        <div
          style={{
            fontSize: 10,
            fontFamily: 'var(--font-ui)',
            color: 'var(--text-secondary)',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            marginBottom: 'var(--space-2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 'var(--space-2)',
          }}
        >
          {label}
          {tag && <Tag tone={tagTone} size="sm">{tag}</Tag>}
        </div>
        <div
          className="font-display kpi-value-glow"
          style={{ fontSize: 22, color: toneColor }}
        >
          {value}
        </div>
        {subtitle && (
          <div
            style={{
              fontSize: 10,
              fontFamily: 'var(--font-data)',
              color: 'var(--text-dim)',
              marginTop: 'var(--space-1)',
            }}
          >
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
}
