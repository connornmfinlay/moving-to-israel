/** @jest-environment node */
import { buildSnapshot, snapshotRefs } from '../src/ai/snapshot';
import type { profile, tasks } from '../src/db/schema';

type ProfileRow = typeof profile.$inferSelect;
type TaskRow = typeof tasks.$inferSelect;

const me: ProfileRow = {
  id: 1,
  name: 'Dana',
  moveDate: '2027-01-15',
  movingFrom: 'London',
  destinationCity: 'Tel Aviv',
  occupation: 'work',
  makingAliyah: true,
  hasPets: false,
  shipping: true,
  household: 'partner',
  partnerStatus: 'needs-visa',
  currentHome: 'rent',
  jobStatus: 'remote',
  hebrewLevel: 'basic',
  willDrive: true,
  budgetTarget: null,
  milestoneNotificationIds: [],
  hebrewReminderEnabled: false,
  hebrewReminderTime: '19:00',
  hebrewReminderNotificationId: null,
};

const task = (id: number, done: boolean, deadline: string | null = null): TaskRow => ({
  id,
  title: `Task ${id}`,
  category: 'Documents',
  deadline,
  notes: 'private note',
  links: ['https://example.com/secret'],
  reminderAt: '2026-10-01T09:00:00.000Z',
  reminderNotificationId: 'notif-1',
  done,
});

describe('buildSnapshot', () => {
  it('builds the minimal payload shape', () => {
    const snap = buildSnapshot(me, [task(1, false, '2026-10-01'), task(2, true)], new Date(2026, 8, 27, 23, 30));
    expect(snap).toEqual({
      today: '2026-09-27',
      moveDate: '2027-01-15',
      circumstances: {
        movingFrom: 'London',
        destinationCity: 'Tel Aviv',
        occupation: 'work',
        makingAliyah: true,
        hasPets: false,
        shipping: true,
        household: 'partner',
        partnerStatus: 'needs-visa',
        currentHome: 'rent',
        jobStatus: 'remote',
        hebrewLevel: 'basic',
        willDrive: true,
      },
      openTasks: [{ ref: 't1', title: 'Task 1', category: 'Documents', deadline: '2026-10-01' }],
      doneTasks: [{ ref: 't2', title: 'Task 2', category: 'Documents', deadline: null }],
    });
  });

  it('keeps a ref -> task id map on device, outside the serialised payload', () => {
    const named = (id: number, done: boolean) => ({ ...task(id, done), title: 'x' });
    const snap = buildSnapshot(me, [named(9012, true), named(9030, false), named(9005, false)]);
    expect(snap.openTasks.map((t) => t.ref)).toEqual(['t1', 't2']);
    expect(snap.doneTasks.map((t) => t.ref)).toEqual(['t3']);
    expect([...snapshotRefs(snap)]).toEqual([['t1', 9030], ['t2', 9005], ['t3', 9012]]);
    const json = JSON.stringify(snap);
    for (const id of ['9012', '9030', '9005']) expect(json).not.toContain(id);
    expect(snapshotRefs(JSON.parse(json)).size).toBe(0);
  });

  it('excludes notes, links, reminders, ids and name', () => {
    const json = JSON.stringify(buildSnapshot(me, [task(1, false)]));
    for (const secret of ['private note', 'example.com', 'notif-1', 'reminder', 'Dana', '"id"']) {
      expect(json).not.toContain(secret);
    }
  });

  it('handles a missing profile', () => {
    const snap = buildSnapshot(null, []);
    expect(snap.moveDate).toBeNull();
    expect(snap.circumstances).toEqual({
      movingFrom: null,
      destinationCity: null,
      occupation: null,
      makingAliyah: null,
      hasPets: null,
      shipping: null,
      household: null,
      partnerStatus: null,
      currentHome: null,
      jobStatus: null,
      hebrewLevel: null,
      willDrive: null,
    });
    expect(snap.openTasks).toEqual([]);
    expect(snap.doneTasks).toEqual([]);
  });
});
