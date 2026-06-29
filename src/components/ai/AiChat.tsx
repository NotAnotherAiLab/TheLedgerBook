import { useState, useRef, useEffect } from 'react';
import AiMessageBubble from './AiMessageBubble';
import type { AiChatMessage } from '@/store/useAiStore';

interface AiChatProps {
  messages: AiChatMessage[];
  onSend: (message: string) => void;
  isLoading: boolean;
  isOffline: boolean;
  suggestions?: string[];
}

export default function AiChat({
  messages,
  onSend,
  isLoading,
  isOffline,
  suggestions = [],
}: AiChatProps) {
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading || isOffline) return;
    onSend(trimmed);
    setInput('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Messages */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: 'var(--space-3)',
          minHeight: 200,
          maxHeight: 400,
        }}
      >
        {messages.length === 0 && (
          <p
            className="text-muted"
            style={{
              textAlign: 'center',
              padding: 'var(--space-6) 0',
              fontSize: 12,
            }}
          >
            {isOffline
              ? 'Connect Ollama to start chatting with your AI coach'
              : 'Ask your AI coach about your trading data'}
          </p>
        )}
        {messages.map((m) => (
          <AiMessageBubble
            key={m.id}
            role={m.role}
            content={m.content}
            timestamp={m.timestamp}
          />
        ))}
        {isLoading && (
          <div
            className="skeleton-shimmer"
            style={{ height: 40, borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-3)' }}
          />
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {suggestions.length > 0 && messages.length === 0 && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 'var(--space-2)',
            padding: '0 var(--space-3) var(--space-3)',
          }}
        >
          {suggestions.map((s) => (
            <button
              key={s}
              className="hud-btn-ghost"
              onClick={() => onSend(s)}
              disabled={isOffline}
              style={{ fontSize: 10 }}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div
        style={{
          display: 'flex',
          gap: 'var(--space-2)',
          padding: 'var(--space-3)',
          borderTop: '1px solid var(--border-panel)',
        }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={
            isOffline ? 'Ollama offline...' : 'Ask about your trading...'
          }
          disabled={isOffline}
          style={{
            flex: 1,
            padding: 'var(--space-2) var(--space-3)',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-panel)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-ui)',
            fontSize: 12,
            outline: 'none',
          }}
        />
        <button
          className="hud-btn-primary"
          onClick={handleSend}
          disabled={isLoading || isOffline || !input.trim()}
          style={{ fontSize: 11 }}
        >
          {isLoading ? '...' : 'Send'}
        </button>
      </div>
    </div>
  );
}
