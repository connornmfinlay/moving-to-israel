import type { BaseSQLiteDatabase } from 'drizzle-orm/sqlite-core';
import type { SQLiteRunResult } from 'expo-sqlite';
import type * as schema from '../schema';

// A database or a transaction handle, so repos can run inside db.transaction.
export type Db = BaseSQLiteDatabase<'sync', SQLiteRunResult, typeof schema>;
