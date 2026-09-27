import type { profile, tasks } from '../db/schema';

type ProfileRow = typeof profile.$inferSelect;
type TaskRow = typeof tasks.$inferSelect;

/** `ref` is a per-snapshot handle ("t1", "t2", ...) the AI uses to point at tasks; never a DB id. */
export type SnapshotTask = Pick<TaskRow, 'title' | 'category' | 'deadline'> & { ref: string };

export type Snapshot = {
  today: string;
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
    | 'partnerStatus'
    | 'currentHome'
    | 'jobStatus'
    | 'hebrewLevel'
    | 'willDrive'
  >;
  openTasks: SnapshotTask[];
  doneTasks: SnapshotTask[];
};

// ref -> task id, kept in memory on device only; a WeakMap entry is never serialised with the snapshot.
const refMaps = new WeakMap<Snapshot, ReadonlyMap<string, number>>();

/** Task ids behind the refs of a snapshot built by buildSnapshot (empty for any other object). */
export function snapshotRefs(snapshot: Snapshot): ReadonlyMap<string, number> {
  return refMaps.get(snapshot) ?? new Map();
}

const pad = (n: number) => String(n).padStart(2, '0');
const localDay = (now: Date) => `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

// Minimal context sent to the AI. Allow-list only: task title, category, deadline and a
// per-snapshot ref; profile circumstances; move date; today's local date. Notes, links,
// reminders, DB ids, name and photos are never included.
export function buildSnapshot(me: ProfileRow | null, taskRows: TaskRow[], now: Date = new Date()): Snapshot {
  const refs = new Map<string, number>();
  const toTask = (t: TaskRow): SnapshotTask => {
    const ref = `t${refs.size + 1}`;
    refs.set(ref, t.id);
    return { ref, title: t.title, category: t.category, deadline: t.deadline ?? null };
  };
  const snapshot: Snapshot = {
    today: localDay(now),
    moveDate: me?.moveDate ?? null,
    circumstances: {
      movingFrom: me?.movingFrom ?? null,
      destinationCity: me?.destinationCity ?? null,
      occupation: me?.occupation ?? null,
      makingAliyah: me?.makingAliyah ?? null,
      hasPets: me?.hasPets ?? null,
      shipping: me?.shipping ?? null,
      household: me?.household ?? null,
      partnerStatus: me?.partnerStatus ?? null,
      currentHome: me?.currentHome ?? null,
      jobStatus: me?.jobStatus ?? null,
      hebrewLevel: me?.hebrewLevel ?? null,
      willDrive: me?.willDrive ?? null,
    },
    openTasks: taskRows.filter((t) => !t.done).map(toTask),
    doneTasks: taskRows.filter((t) => t.done).map(toTask),
  };
  refMaps.set(snapshot, refs);
  return snapshot;
}
