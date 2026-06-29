import Dexie, { type Table } from 'dexie';
import type { TradeRecord, TradeSession } from '@/types';

export class TheLedgerBookDB extends Dexie {
  trades!: Table<TradeRecord, string>;
  sessions!: Table<TradeSession, string>;

  constructor() {
    super('TheLedgerBook');
    this.version(1).stores({
      trades: 'id, timestamp, asset, side, direction, closedPnl, fee',
      sessions: 'sessionId, asset, side, openTime, closeTime, netPnl',
    });
  }
}

export const db = new TheLedgerBookDB();
