interface ScanlineOverlayProps {
  opacity?: number;
  speed?: number;
  density?: number;
}

export default function ScanlineOverlay({
  opacity = 0.05,
  speed = 8,
  density = 4,
}: ScanlineOverlayProps) {
  return (
    <div
      className="hud-scanlines"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 9999,
        opacity,
        background: `repeating-linear-gradient(0deg, transparent, transparent ${density - 1}px, rgba(0,212,170,0.06) ${density}px, transparent ${density + 1}px)`,
        animation: `hud-scan-drift ${speed}s linear infinite`,
      }}
      aria-hidden="true"
    />
  );
}
