import Dexie, { type Table } from 'dexie';
import type { TradeRecord, TradeSession, SessionAnnotation } from '@/types';

export class TheLedgerBookDB extends Dexie {
  trades!: Table<TradeRecord, string>;
  sessions!: Table<TradeSession, string>;
  annotations!: Table<SessionAnnotation, string>;

  constructor() {
    super('TheLedgerBook');
    this.version(2).stores({
      trades: 'id, timestamp, asset, side, direction, closedPnl, fee',
      sessions: 'sessionId, asset, side, openTime, closeTime, netPnl',
      annotations: 'sessionId',
    });
  }
}

export const db = new TheLedgerBookDB();
