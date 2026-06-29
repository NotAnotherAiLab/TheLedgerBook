import { db } from './schema';
import type { TradeRecord, TradeSession, SessionAnnotation } from '@/types';

export async function clearAllData(): Promise<void> {
  await db.trades.clear();
  await db.sessions.clear();
  await db.annotations.clear();
}

export async function saveTrades(trades: TradeRecord[]): Promise<void> {
  await db.trades.bulkPut(trades);
}

export async function saveSessions(sessions: TradeSession[]): Promise<void> {
  await db.sessions.bulkPut(sessions);
}

export async function getAllTrades(): Promise<TradeRecord[]> {
  return db.trades.orderBy('timestamp').reverse().toArray();
}

export async function getAllSessions(): Promise<TradeSession[]> {
  return db.sessions.orderBy('openTime').reverse().toArray();
}

export async function getTradesByAsset(asset: string): Promise<TradeRecord[]> {
  return db.trades.where('asset').equals(asset).sortBy('timestamp');
}

export async function getSessionsByAsset(asset: string): Promise<TradeSession[]> {
  return db.sessions.where('asset').equals(asset).sortBy('openTime');
}

export async function getTradesByDateRange(start: Date, end: Date): Promise<TradeRecord[]> {
  return db.trades.where('timestamp').between(start, end, true, true).sortBy('timestamp');
}

export async function getTradeCount(): Promise<number> {
  return db.trades.count();
}

export async function getSessionCount(): Promise<number> {
  return db.sessions.count();
}

// ─── Annotations ───

export async function saveSessionAnnotation(annotation: SessionAnnotation): Promise<void> {
  await db.annotations.put(annotation);
}

export async function getSessionAnnotation(sessionId: string): Promise<SessionAnnotation | undefined> {
  return db.annotations.get(sessionId);
}

export async function getAllSessionAnnotations(): Promise<SessionAnnotation[]> {
  return db.annotations.toArray();
}

export async function getAnnotationCount(): Promise<number> {
  return db.annotations.count();
}
