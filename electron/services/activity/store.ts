import fs from 'node:fs';
import path from 'node:path';
import initSqlJs, { type Database } from 'sql.js';
import type { ActivityLogEntry } from '../../shared/protocol';

const CREATE_SQL = `
CREATE TABLE IF NOT EXISTS activity_log (
  id TEXT PRIMARY KEY NOT NULL,
  timestamp TEXT NOT NULL,
  action_title TEXT NOT NULL,
  target TEXT NOT NULL,
  source TEXT NOT NULL,
  status TEXT NOT NULL,
  details TEXT NOT NULL,
  ipc_channel TEXT NOT NULL,
  requires_confirmation INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_activity_created_at ON activity_log(created_at DESC);
`;

export class ActivityStore {
  private db: Database | null = null;
  private readonly dbPath: string;
  private readonly wasmDirectory: string;

  constructor(userDataPath: string, wasmDirectory: string) {
    this.dbPath = path.join(userDataPath, 'nova-activity.sqlite');
    this.wasmDirectory = wasmDirectory;
  }

  async init(): Promise<void> {
    const SQL = await initSqlJs({
      locateFile: (file: string) => path.join(this.wasmDirectory, file),
    });

    if (fs.existsSync(this.dbPath)) {
      const fileBuffer = fs.readFileSync(this.dbPath);
      this.db = new SQL.Database(fileBuffer);
    } else {
      this.db = new SQL.Database();
    }

    this.db.run(CREATE_SQL);
    this.persist();
  }

  list(): ActivityLogEntry[] {
    this.ensureReady();
    const result = this.db!.exec(
      `SELECT id, timestamp, action_title, target, source, status, details, ipc_channel, requires_confirmation
       FROM activity_log
       ORDER BY created_at DESC
       LIMIT 500`
    );

    if (!result.length) {
      return [];
    }

    const { columns, values } = result[0];
    return values.map((row: (string | number | null | Uint8Array)[]) => {
      const record: Record<string, unknown> = {};
      columns.forEach((col: string, index: number) => {
        record[col] = row[index];
      });
      return {
        id: String(record.id),
        timestamp: String(record.timestamp),
        actionTitle: String(record.action_title),
        target: String(record.target),
        source: record.source as ActivityLogEntry['source'],
        status: record.status as ActivityLogEntry['status'],
        details: String(record.details),
        ipcChannel: String(record.ipc_channel),
        requiresConfirmation: Boolean(record.requires_confirmation),
      };
    });
  }

  upsert(entry: ActivityLogEntry): void {
    this.ensureReady();
    this.db!.run(
      `INSERT INTO activity_log (
        id, timestamp, action_title, target, source, status, details, ipc_channel, requires_confirmation, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        timestamp=excluded.timestamp,
        action_title=excluded.action_title,
        target=excluded.target,
        source=excluded.source,
        status=excluded.status,
        details=excluded.details,
        ipc_channel=excluded.ipc_channel,
        requires_confirmation=excluded.requires_confirmation`,
      [
        entry.id,
        entry.timestamp,
        entry.actionTitle,
        entry.target,
        entry.source,
        entry.status,
        entry.details,
        entry.ipcChannel,
        entry.requiresConfirmation ? 1 : 0,
        Date.now(),
      ]
    );
    this.persist();
  }

  getById(id: string): ActivityLogEntry | null {
    this.ensureReady();
    const stmt = this.db!.prepare(
      `SELECT id, timestamp, action_title, target, source, status, details, ipc_channel, requires_confirmation
       FROM activity_log WHERE id = ?`
    );
    stmt.bind([id]);
    if (!stmt.step()) {
      stmt.free();
      return null;
    }
    const record = stmt.getAsObject();
    stmt.free();
    return {
      id: String(record.id),
      timestamp: String(record.timestamp),
      actionTitle: String(record.action_title),
      target: String(record.target),
      source: record.source as ActivityLogEntry['source'],
      status: record.status as ActivityLogEntry['status'],
      details: String(record.details),
      ipcChannel: String(record.ipc_channel),
      requiresConfirmation: Boolean(record.requires_confirmation),
    };
  }

  close(): void {
    if (this.db) {
      this.persist();
      this.db.close();
      this.db = null;
    }
  }

  private persist(): void {
    if (!this.db) return;
    const data = this.db.export();
    fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    fs.writeFileSync(this.dbPath, Buffer.from(data));
  }

  private ensureReady(): void {
    if (!this.db) {
      throw new Error('ActivityStore is not initialized');
    }
  }
}
