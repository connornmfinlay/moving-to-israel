/** @jest-environment node */
import migrations from '../drizzle/migrations';
import { getTableColumns, getTableName } from 'drizzle-orm';
import * as schema from '../src/db/schema';

// Use real SQLite, since jest-expo mocks the native database module.
const { DatabaseSync } = process.getBuiltinModule('node:sqlite') as typeof import('node:sqlite');

describe('core database migration', () => {
  let sqlite: InstanceType<typeof DatabaseSync>;

  beforeEach(() => {
    sqlite = new DatabaseSync(':memory:');
    sqlite.exec('PRAGMA foreign_keys = ON');
    for (const entry of migrations.journal.entries) {
      const key = `m${String(entry.idx).padStart(4, '0')}`;
      sqlite.exec(migrations.migrations[key as keyof typeof migrations.migrations]);
    }
  });

  afterEach(() => sqlite.close());

  it('creates all twelve tables with columns matching the typed schema', () => {
    expect(Object.keys(schema)).toHaveLength(12);
    for (const table of Object.values(schema)) {
      const columns = sqlite.prepare(`PRAGMA table_info("${getTableName(table)}")`).all();
      expect(columns.map((column) => column.name).sort()).toEqual(
        Object.values(getTableColumns(table)).map((column) => column.name).sort(),
      );
      expect(columns.map((column) => column.name).join(' ')).not.toMatch(/attachment|document/i);
    }
  });

  it('stores task metadata and supplies empty links and an unfinished default', () => {
    sqlite.prepare('INSERT INTO tasks (title, category) VALUES (?, ?)').run('Pack', 'moving');
    expect(sqlite.prepare('SELECT done, links, deadline, reminder_at FROM tasks').get()).toEqual({
      done: 0, links: '[]', deadline: null, reminder_at: null,
    });
    const task: typeof schema.tasks.$inferInsert = {
      title: 'Plan', category: 'moving', deadline: '2026-12-01', notes: 'Example note',
      links: ['https://example.com'], reminderAt: '2026-11-30T09:00:00Z', done: true,
    };
    sqlite.prepare(`INSERT INTO tasks (title, category, deadline, notes, links, reminder_at, done)
      VALUES (?, ?, ?, ?, ?, ?, ?)`).run(
      task.title, task.category, task.deadline!, task.notes!, JSON.stringify(task.links),
      task.reminderAt!, Number(task.done),
    );
    expect(sqlite.prepare('SELECT * FROM tasks WHERE id = 2').get()).toEqual({
      id: 2, title: task.title, category: task.category, deadline: task.deadline,
      notes: task.notes, links: JSON.stringify(task.links), reminder_at: task.reminderAt, reminder_notification_id: null, done: 1,
    });
  });

  it('rejects orphan subtasks and removes subtasks when their task is deleted', () => {
    const insert = sqlite.prepare('INSERT INTO subtasks (task_id, title) VALUES (?, ?)');
    expect(() => insert.run(99, 'Orphan')).toThrow();
    sqlite.exec("INSERT INTO tasks (id, title, category) VALUES (1, 'Pack', 'moving')");
    insert.run(1, 'Clothes');
    expect(sqlite.prepare('SELECT done FROM subtasks').get()).toEqual({ done: 0 });
    sqlite.exec('DELETE FROM tasks WHERE id = 1');
    expect(sqlite.prepare('SELECT * FROM subtasks').all()).toEqual([]);
  });
});
