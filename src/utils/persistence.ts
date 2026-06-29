import { db } from '../db/schema';
import type { ResponseDepth } from '../store/useAiStore';

export interface PersistedSettings {
  selectedProvider: string;
  providerBaseUrl: string;
  providerModel: string;
  responseDepth: ResponseDepth;
  useFullContext: boolean;
  keyPersistenceMode: string;
  glowIntensity: number;
  rValue: number;
}


export async function loadPersistedSettings(): Promise<PersistedSettings | null> {
  try {
    const raw = localStorage.getItem('tlb-settings');
    if (raw) return JSON.parse(raw) as PersistedSettings;
    return null;
  } catch {
    return null;
  }
}

export function savePersistedSettings(settings: PersistedSettings): void {
  try {
    localStorage.setItem('tlb-settings', JSON.stringify(settings));
  } catch {
    // Silently fail if storage full
  }
}

export interface WorkspaceMetadata {
  id: string;
  sourceName: string;
  importedAt: string;
  tradeCount: number;
  sessionCount: number;
  assetCount: number;
  firstTradeTime: string | null;
  lastTradeTime: string | null;
}


export async function loadWorkspaceMeta(): Promise<WorkspaceMetadata | null> {
  try {
    const raw = localStorage.getItem('tlb-workspace');
    if (raw) return JSON.parse(raw) as WorkspaceMetadata;
    return null;
  } catch {
    return null;
  }
}

export async function saveWorkspaceMeta(meta: WorkspaceMetadata): Promise<void> {
  try {
    localStorage.setItem('tlb-workspace', JSON.stringify(meta));
  } catch {
    // Silently fail
  }
}

export async function hasExistingWorkspace(): Promise<boolean> {
  const count = await db.trades.count();
  return count > 0;
}
