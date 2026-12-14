import { encryptRecord, decryptRecord, assertOwnerShop, assertRecordPrefix, recordExpiry, MAX_SHOP_RECORDS, type RecordStore } from './record-store.js';
import { chmodSync, existsSync, lstatSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

/** Persistent encrypted records. Keys identify grants; credential payloads stay encrypted. */
export class SecretStore implements RecordStore {
  private static readonly CLEANUP_INTERVAL_MS = 60_000;
  private db: DatabaseSync;
  private cleanupTimer?: ReturnType<typeof setInterval>;
  private closed = false;
  private inTransaction = false;
  private lastCleanupAt: number;
  private stmtPut: ReturnType<DatabaseSync['prepare']>;
  private stmtGet: ReturnType<DatabaseSync['prepare']>;
  private stmtRemove: ReturnType<DatabaseSync['prepare']>;
  private stmtRemoveByShop: ReturnType<DatabaseSync['prepare']>;
  private stmtListByShop: ReturnType<DatabaseSync['prepare']>;
  private stmtCleanup: ReturnType<DatabaseSync['prepare']>;
  constructor(filename: string, private key: Buffer) {
    if (key.length !== 32) throw new Error('CONNECTOR_STORAGE_KEY must be a base64-encoded 32-byte key.');
    if (filename !== ':memory:') {
      mkdirSync(dirname(filename), { recursive: true, mode: 0o700 });
      if (existsSync(filename) && lstatSync(filename).isSymbolicLink()) throw new Error('Database must not be a symlink.');
    }
    this.db = new DatabaseSync(filename);
    if (filename !== ':memory:') chmodSync(filename, 0o600);
    try {
      this.db.exec('PRAGMA busy_timeout = 5000');
      if (filename !== ':memory:') {
        this.db.exec('PRAGMA journal_mode = WAL');
        this.db.exec('PRAGMA synchronous = FULL');
      }
      this.transaction(() => {
        this.db.exec('CREATE TABLE IF NOT EXISTS records (key TEXT PRIMARY KEY, payload TEXT NOT NULL, expires INTEGER NOT NULL, owner_shop TEXT)');
        if (!this.db.prepare('PRAGMA table_info(records)').all().some(column => column.name === 'owner_shop')) {
          this.db.exec('ALTER TABLE records ADD COLUMN owner_shop TEXT');
        }
        this.db.exec('CREATE INDEX IF NOT EXISTS records_owner_shop ON records(owner_shop, key)');
        this.db.exec('CREATE INDEX IF NOT EXISTS records_expiry ON records(expires)');
      });
      this.stmtPut = this.db.prepare('INSERT OR REPLACE INTO records (key, payload, expires, owner_shop) VALUES (?, ?, ?, ?)');
      this.stmtGet = this.db.prepare('SELECT payload FROM records WHERE key = ? AND expires > ?');
      this.stmtRemove = this.db.prepare('DELETE FROM records WHERE key = ?');
      this.stmtRemoveByShop = this.db.prepare('DELETE FROM records WHERE owner_shop = ?');
      this.stmtListByShop = this.db.prepare('SELECT key, payload FROM records WHERE owner_shop = ? AND expires > ? AND substr(key, 1, length(?)) = ? ORDER BY key LIMIT ?');
      this.stmtCleanup = this.db.prepare('DELETE FROM records WHERE expires <= ?');
      this.lastCleanupAt = Date.now();
    } catch (error) { this.db.close(); throw error; }
  }
  private transaction<T>(callback: () => T): T {
    if (this.inTransaction) return callback();
    this.db.exec('BEGIN IMMEDIATE');
    this.inTransaction = true;
    try { const result = callback(); this.db.exec('COMMIT'); return result; }
    catch (error) { this.db.exec('ROLLBACK'); throw error; }
    finally { this.inTransaction = false; }
  }
  batch<T>(callback: () => T): T {
    return this.transaction(callback);
  }
  put(key: string, value: unknown, ttlSeconds: number, ownerShop?: string): void {
    if (ownerShop !== undefined) assertOwnerShop(ownerShop);
    const now = Date.now();
    const payload = encryptRecord(key, value, this.key);
    const expires = recordExpiry(ttlSeconds, now);
    if (this.inTransaction) {
      this.stmtPut.run(key, payload, expires, ownerShop ?? null);
      return;
    }
    if (now - this.lastCleanupAt >= SecretStore.CLEANUP_INTERVAL_MS) {
      this.transaction(() => {
        this.stmtPut.run(key, payload, expires, ownerShop ?? null);
        this.stmtCleanup.run(now);
        this.lastCleanupAt = now;
      });
      return;
    }
    this.stmtPut.run(key, payload, expires, ownerShop ?? null);
  }
  get<T>(key: string): T | undefined {
    const row = this.stmtGet.get(key, Date.now());
    if (!row) return undefined;
    return decryptRecord<T>(key, row.payload as string, this.key);
  }
  take<T>(key: string): T | undefined {
    return this.transaction(() => { const value = this.get<T>(key); this.remove(key); return value; });
  }
  remove(key: string): void { this.stmtRemove.run(key); }
  removeByShop(shop: string): void {
    assertOwnerShop(shop);
    this.transaction(() => { this.stmtRemoveByShop.run(shop); });
  }
  listByShop<T>(shop: string, prefix: string): Array<{ key: string; value: T }> {
    assertOwnerShop(shop); assertRecordPrefix(prefix);
    const rows = this.stmtListByShop.all(shop, Date.now(), prefix, prefix, MAX_SHOP_RECORDS + 1);
    if (rows.length > MAX_SHOP_RECORDS) throw new Error('Shop record listing exceeds its safety limit; narrow the prefix.');
    return rows.map(row => ({ key: row.key as string, value: decryptRecord<T>(row.key as string, row.payload as string, this.key) }));
  }
  cleanup(): void {
    const now = Date.now();
    this.stmtCleanup.run(now);
    this.lastCleanupAt = now;
  }
  /** Explicitly started by the HTTP process; an unref timer never keeps shutdown waiting. */
  startCleanup(intervalMs = 60_000): void {
    if (this.closed) throw new Error('Cannot start cleanup on a closed record store.');
    if (!Number.isSafeInteger(intervalMs) || intervalMs < 1 || intervalMs > 2_147_483_647) throw new Error('Invalid cleanup interval.');
    if (this.cleanupTimer) return;
    this.cleanup();
    this.cleanupTimer = setInterval(() => {
      try { this.cleanup(); }
      catch { console.error('Expired credential cleanup failed; it will retry.'); }
    }, intervalMs);
    this.cleanupTimer.unref();
  }
  close(): void {
    if (this.closed) return;
    if (this.cleanupTimer) clearInterval(this.cleanupTimer);
    this.cleanupTimer = undefined;
    this.db.close(); this.closed = true;
  }
}
