/** @jest-environment node */
import { buildSnapshot } from '../src/ai/snapshot';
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
  household: 'alone',
  budgetTarget: null,
  milestoneNotificationIds: [],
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
    const snap = buildSnapshot(me, [task(1, false, '2026-10-01'), task(2, true)]);
    expect(snap).toEqual({
      moveDate: '2027-01-15',
      circumstances: {
        movingFrom: 'London',
        destinationCity: 'Tel Aviv',
        occupation: 'work',
        makingAliyah: true,
        hasPets: false,
        shipping: true,
        household: 'alone',
      },
      openTasks: [{ title: 'Task 1', category: 'Documents', deadline: '2026-10-01' }],
      doneTasks: [{ title: 'Task 2', category: 'Documents', deadline: null }],
    });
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
    });
    expect(snap.openTasks).toEqual([]);
    expect(snap.doneTasks).toEqual([]);
  });
});
