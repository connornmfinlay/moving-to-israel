import { drizzle } from 'drizzle-orm/expo-sqlite';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import { openDatabaseSync } from 'expo-sqlite';
import migrations from '../../drizzle/migrations';
import * as schema from './schema';

// Open only when requested; all data stays in the app's local SQLite database.
export async function openDatabase() {
  const sqlite = openDatabaseSync('moving-to-israel.db');
  try {
    sqlite.execSync('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');
    const db = drizzle(sqlite, { schema });
    await migrate(db, migrations);
    return db;
  } catch (error) {
    sqlite.closeSync();
    throw error;
  }
}

let shared: ReturnType<typeof openDatabase> | undefined;

// One shared connection for the app's screens; retried on next call if opening fails.
export function getDatabase() {
  shared ??= openDatabase().catch((error) => {
    shared = undefined;
    throw error;
  });
  return shared;
}
