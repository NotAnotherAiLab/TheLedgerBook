interface DataSweepProps {
  active?: boolean;
  speed?: number;
}

export default function DataSweep({ active = true, speed = 5 }: DataSweepProps) {
  if (!active) return null;
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        borderRadius: 'inherit',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: '-2px',
          left: 0,
          right: 0,
          height: 2,
          background: 'linear-gradient(90deg, transparent, var(--accent-primary, #00d4aa), transparent)',
          opacity: 0.25,
          animation: `hud-sweep-vertical ${speed}s linear infinite`,
        }}
      />
    </div>
  );
}
