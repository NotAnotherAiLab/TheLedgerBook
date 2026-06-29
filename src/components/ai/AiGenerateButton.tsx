interface AiGenerateButtonProps {
  onClick: () => void;
  isLoading: boolean;
  isOffline: boolean;
  label?: string;
  disabled?: boolean;
}

export default function AiGenerateButton({
  onClick,
  isLoading,
  isOffline,
  label = 'Generate AI Commentary',
  disabled = false,
}: AiGenerateButtonProps) {
  if (isOffline) {
    return (
      <button
        className="hud-btn-ghost"
        disabled
        title="Ollama is offline — connect in Settings to enable AI features"
        style={{
          opacity: 0.4,
          cursor: 'not-allowed',
          fontSize: 11,
        }}
      >
        ◇ {label}
      </button>
    );
  }

  return (
    <button
      className="hud-btn-primary"
      onClick={onClick}
      disabled={isLoading || disabled}
      style={{
        fontSize: 11,
        opacity: isLoading ? 0.7 : 1,
        borderColor: isLoading ? 'var(--accent-ai)' : undefined,
        color: isLoading ? 'var(--accent-ai)' : undefined,
        background: isLoading ? 'var(--accent-ai-glow)' : undefined,
      }}
    >
      {isLoading ? '⟳ Generating...' : `◇ ${label}`}
    </button>
  );
}
