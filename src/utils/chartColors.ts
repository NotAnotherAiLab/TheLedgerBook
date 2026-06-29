export const CHART_COLORS = {
  primary: 'var(--accent-primary)',
  secondary: 'var(--accent-secondary)',
  profit: 'var(--color-profit)',
  loss: 'var(--color-loss)',
  muted: 'var(--text-dim)',
  grid: 'rgba(255,255,255,0.04)',
  tooltipBg: 'rgba(13, 18, 32, 0.95)',
} as const;

/** Heatmap color scale: loss → neutral → profit */
export function pnlHeatmapColor(value: number): string {
  if (value > 200) return '#00ff88';
  if (value > 50) return '#00cc66';
  if (value > 0) return '#1a4a2a';
  if (value === 0) return '#1a1a2e';
  if (value > -50) return '#4a1a1a';
  if (value > -200) return '#8b1a1a';
  return '#cc2222';
}

/** Asset color palette for consistent per-asset coloring */
const ASSET_PALETTE = [
  '#00e5cc', '#00b4ff', '#ff6b6b', '#ffd93d',
  '#6c5ce7', '#00ff88', '#ff8c00', '#e84393',
  '#0984e3', '#00cec9', '#a29bfe', '#fd79a8',
];

export function assetColor(index: number): string {
  return ASSET_PALETTE[index % ASSET_PALETTE.length] ?? '#00e5cc';
}

export function assetColorMap(assets: string[]): Record<string, string> {
  const map: Record<string, string> = {};
  assets.forEach((a, i) => {
    map[a] = assetColor(i);
  });
  return map;
}
