import { Pressable, Text } from 'react-native';
import { daysUntil } from '../logic/dates';

export type TaskRowTask = { id: number; title: string; deadline: string | null };

type Props = { task: TaskRowTask; onPress: (id: number) => void; now?: Date };

export function dueLabel(deadline: string | null, now: Date): string {
  const days = daysUntil(deadline, now);
  if (days === null) return 'No deadline';
  if (days < 0) return `${-days}d overdue`;
  if (days === 0) return 'Due today';
  return `Due in ${days}d`;
}

/** A tappable task summary: title and due label. */
export function TaskRow({ task, onPress, now = new Date() }: Props) {
  const label = dueLabel(task.deadline, now);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${task.title}, ${label}`}
      onPress={() => onPress(task.id)}
      style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, gap: 12 }}
    >
      <Text style={{ flexShrink: 1 }}>{task.title}</Text>
      <Text style={{ color: '#6b7280' }}>{label}</Text>
    </Pressable>
  );
}
