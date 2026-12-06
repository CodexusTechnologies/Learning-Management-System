import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { config } from '../config.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let database;

export function openDatabase(file = config.databaseFile) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  database = new DatabaseSync(file);
  database.exec('PRAGMA journal_mode = WAL;');
  database.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
  return database;
}

export function getDb() {
  if (!database) openDatabase();
  return database;
}

export function closeDatabase() {
  if (database) {
    database.close();
    database = undefined;
  }
}

/** Small query helpers so route files stay readable. */
export const db = {
  all: (sql, ...params) => getDb().prepare(sql).all(...params),
  get: (sql, ...params) => getDb().prepare(sql).get(...params),
  run: (sql, ...params) => getDb().prepare(sql).run(...params),
  exec: (sql) => getDb().exec(sql),
  transaction(fn) {
    const conn = getDb();
    conn.exec('BEGIN');
    try {
      const result = fn();
      conn.exec('COMMIT');
      return result;
    } catch (error) {
      conn.exec('ROLLBACK');
      throw error;
    }
  },
};

export function parseJson(value, fallback) {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}
