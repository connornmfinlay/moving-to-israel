import type { profile, tasks } from '../db/schema';

type ProfileRow = typeof profile.$inferSelect;
type TaskRow = typeof tasks.$inferSelect;

export type SnapshotTask = Pick<TaskRow, 'title' | 'category' | 'deadline'>;

export type Snapshot = {
  moveDate: string | null;
  circumstances: Pick<
    ProfileRow,
    | 'movingFrom'
    | 'destinationCity'
    | 'occupation'
    | 'makingAliyah'
    | 'hasPets'
    | 'shipping'
    | 'household'
  >;
  openTasks: SnapshotTask[];
  doneTasks: SnapshotTask[];
};

// Minimal context sent to the AI. Allow-list only: notes, links, reminders,
// ids, name and photos are never included.
export function buildSnapshot(me: ProfileRow | null, taskRows: TaskRow[]): Snapshot {
  const toTask = (t: TaskRow): SnapshotTask => ({
    title: t.title,
    category: t.category,
    deadline: t.deadline ?? null,
  });
  return {
    moveDate: me?.moveDate ?? null,
    circumstances: {
      movingFrom: me?.movingFrom ?? null,
      destinationCity: me?.destinationCity ?? null,
      occupation: me?.occupation ?? null,
      makingAliyah: me?.makingAliyah ?? null,
      hasPets: me?.hasPets ?? null,
      shipping: me?.shipping ?? null,
      household: me?.household ?? null,
    },
    openTasks: taskRows.filter((t) => !t.done).map(toTask),
    doneTasks: taskRows.filter((t) => t.done).map(toTask),
  };
}
