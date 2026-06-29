interface ShortcutHelpModalProps {
  shortcuts: { keys: string; description: string }[];
  onClose: () => void;
}

export default function ShortcutHelpModal({
  shortcuts,
  onClose,
}: ShortcutHelpModalProps) {
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(5, 8, 16, 0.85)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10000,
      }}
    >
      <div
        className="hud-panel"
        onClick={(e) => e.stopPropagation()}
        style={{ width: 420, maxHeight: '80vh', overflow: 'auto' }}
      >
        <div className="hud-panel-content" style={{ padding: 'var(--space-6)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
            <h3
              className="font-display glow-text"
              style={{ fontSize: 14, letterSpacing: '0.08em', textTransform: 'uppercase', margin: 0 }}
            >
              Keyboard Shortcuts
            </h3>
            <button
              className="hud-btn-ghost"
              onClick={onClose}
              style={{ fontSize: 14, padding: 0 }}
            >
              ✕
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {shortcuts.map((sc) => (
              <div
                key={sc.keys}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: 'var(--space-2) var(--space-3)',
                  borderRadius: 'var(--radius-sm)',
                }}
              >
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {sc.description}
                </span>
                <kbd
                  style={{
                    padding: '2px 8px',
                    fontSize: 11,
                    fontFamily: 'var(--font-data)',
                    color: 'var(--accent-primary)',
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-bright)',
                    borderRadius: 'var(--radius-sm)',
                    letterSpacing: '0.04em',
                  }}
                >
                  {sc.keys}
                </kbd>
              </div>
            ))}
          </div>

          <p className="text-dim" style={{ fontSize: 10, marginTop: 'var(--space-4)', textAlign: 'center' }}>
            Press <kbd style={{ padding: '1px 4px', fontSize: 10, fontFamily: 'var(--font-data)', color: 'var(--accent-primary)', background: 'var(--bg-surface)', border: '1px solid var(--border-bright)', borderRadius: 2 }}>?</kbd> anytime to toggle this help
          </p>
        </div>
      </div>
    </div>
  );
}
