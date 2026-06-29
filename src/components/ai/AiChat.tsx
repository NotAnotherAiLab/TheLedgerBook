import { useState, useRef, useEffect } from 'react';
import AiMessageBubble from './AiMessageBubble';
import type { AiChatMessage } from '@/store/useAiStore';
import type { ResponseDepth } from '@/store/useAiStore';

interface AiChatProps {
  messages: AiChatMessage[];
  onSend: (message: string) => void;
  isLoading: boolean;
  isOffline: boolean;
  suggestions?: string[];
  responseDepth: ResponseDepth;
  useFullContext: boolean;
  onDepthChange: (d: ResponseDepth) => void;
  onFullContextChange: (v: boolean) => void;
}

export default function AiChat({
  messages,
  onSend,
  isLoading,
  isOffline,
  suggestions = [],
  responseDepth,
  useFullContext,
  onDepthChange,
  onFullContextChange,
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
      {/* Controls bar */}
      <div style={{ display: 'flex', gap: 'var(--space-3)', padding: 'var(--space-2) var(--space-3)', borderBottom: '1px solid var(--border-panel)', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
          <span style={{ fontSize: 9, color: 'var(--text-dim)', textTransform: 'uppercase' }}>Depth</span>
          <select
            value={responseDepth}
            onChange={(e) => onDepthChange(e.target.value as ResponseDepth)}
            style={{
              padding: '1px 6px', fontSize: 10, fontFamily: 'var(--font-ui)',
              background: 'var(--bg-surface)', border: '1px solid var(--border-panel)',
              borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', outline: 'none',
            }}
          >
            <option value="compact">Compact</option>
            <option value="standard">Standard</option>
            <option value="deep">Deep</option>
          </select>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: 'var(--text-secondary)', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={useFullContext}
            onChange={(e) => onFullContextChange(e.target.checked)}
            style={{ accentColor: 'var(--accent-primary)' }}
          />
          Full context
        </label>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 'var(--space-3)', minHeight: 200, maxHeight: 400 }}>
        {messages.length === 0 && (
          <p className="text-muted" style={{ textAlign: 'center', padding: 'var(--space-6) 0', fontSize: 12 }}>
            {isOffline ? 'Connect a provider to start chatting' : 'Ask your AI coach about your trading data'}
          </p>
        )}
        {messages.map((m) => (
          <AiMessageBubble key={m.id} role={m.role} content={m.content} timestamp={m.timestamp} />
        ))}
        {isLoading && (
          <div className="skeleton-shimmer" style={{ height: 60, borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-3)' }} />
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {suggestions.length > 0 && messages.length === 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', padding: '0 var(--space-3) var(--space-3)' }}>
          {suggestions.map((s) => (
            <button key={s} className="hud-btn-ghost" onClick={() => onSend(s)} disabled={isOffline} style={{ fontSize: 10 }}>{s}</button>
          ))}
        </div>
      )}

      {/* Input */}
      <div style={{ display: 'flex', gap: 'var(--space-2)', padding: 'var(--space-3)', borderTop: '1px solid var(--border-panel)' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={isOffline ? 'Provider offline...' : 'Ask a trading question...'}
          disabled={isOffline}
          style={{ flex: 1, padding: 'var(--space-2) var(--space-3)', background: 'var(--bg-surface)', border: '1px solid var(--border-panel)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', fontFamily: 'var(--font-ui)', fontSize: 12, outline: 'none' }}
        />
        <button className="hud-btn-primary" onClick={handleSend} disabled={isLoading || isOffline || !input.trim()} style={{ fontSize: 11 }}>
          {isLoading ? '...' : 'Send'}
        </button>
      </div>
    </div>
  );
}
