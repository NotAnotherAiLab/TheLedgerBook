import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  rightSlot?: ReactNode;
}

export default function PageHeader({
  title,
  description,
  rightSlot,
}: PageHeaderProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        marginBottom: 'var(--space-6)',
        gap: 'var(--space-4)',
      }}
    >
      <div>
        <h2
          className="font-display glow-text hud-heading-scan"
          style={{
            fontSize: 18,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            margin: 0,
          }}
        >
          {title}
        </h2>
        {description && (
          <p className="text-muted" style={{ marginTop: 'var(--space-1)', fontSize: 13 }}>
            {description}
          </p>
        )}
      </div>
      {rightSlot && <div>{rightSlot}</div>}
    </div>
  );
}
