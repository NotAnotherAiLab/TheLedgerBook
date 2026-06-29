interface AiMessageBubbleProps {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: string;
}

export default function AiMessageBubble({
  role,
  content,
  timestamp,
}: AiMessageBubbleProps) {
  const isUser = role === 'user';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: isUser ? 'flex-end' : 'flex-start',
        marginBottom: 'var(--space-3)',
      }}
    >
      <div
        style={{
          maxWidth: '85%',
          padding: 'var(--space-3) var(--space-4)',
          borderRadius: 'var(--radius-md)',
          background: isUser
            ? 'var(--accent-primary-dim)'
            : 'var(--bg-surface)',
          border: isUser
            ? '1px solid var(--accent-primary)'
            : '1px solid var(--border-panel)',
          fontSize: 12,
          fontFamily: 'var(--font-ui)',
          color: 'var(--text-primary)',
          lineHeight: 1.6,
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
      >
        {content}
      </div>
      {timestamp && (
        <span
          style={{
            fontSize: 9,
            color: 'var(--text-dim)',
            marginTop: 2,
          }}
        >
          {new Date(timestamp).toLocaleTimeString()}
        </span>
      )}
    </div>
  );
}
