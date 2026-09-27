import { Pressable, ScrollView, Text, View } from 'react-native';
import { AskChip } from './AskChip';
import { daysUntil } from '../logic/dates';
import { type ProgressTask, percentReady } from '../logic/progress';
import { CATEGORIES } from '../plan/templates';
import { TaskRow, type TaskRowTask } from './TaskRow';

export type TaskListTask = ProgressTask & TaskRowTask & { category: string };

type Props = {
  tasks: readonly TaskListTask[];
  onToggleDone: (id: number) => void;
  onOpenTask: (id: number) => void;
  onAsk?: (question: string) => void;
  now?: Date;
};

/** 'home-admin' -> 'Home admin'. */
export function categoryLabel(category: string): string {
  const words = category.replace(/-/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Group tasks by category: known categories in plan order, then any others alphabetically. */
export function groupByCategory<T extends { category: string }>(tasks: readonly T[]): [string, T[]][] {
  const groups = new Map<string, T[]>();
  for (const task of tasks) {
    const group = groups.get(task.category);
    if (group) group.push(task);
    else groups.set(task.category, [task]);
  }
  const known: readonly string[] = CATEGORIES;
  const rank = (c: string) => (known.includes(c) ? known.indexOf(c) : known.length);
  return [...groups.entries()].sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b));
}

function TaskListRow({ task, onToggleDone, onOpenTask, now }: {
  task: TaskListTask;
  onToggleDone: (id: number) => void;
  onOpenTask: (id: number) => void;
  now: Date;
}) {
  const days = daysUntil(task.deadline, now);
  const overdue = !task.done && days !== null && days < 0;
  return (
    <View
      testID={`task-${task.id}`}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 8,
        borderRadius: 6,
        backgroundColor: overdue ? '#fee2e2' : undefined,
      }}
    >
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.done }}
        accessibilityLabel={`Mark ${task.title} ${task.done ? 'not done' : 'done'}`}
        onPress={() => onToggleDone(task.id)}
        hitSlop={8}
      >
        <Text style={{ fontSize: 18 }}>{task.done ? '☑' : '☐'}</Text>
      </Pressable>
      <View style={{ flex: 1 }}>
        <TaskRow task={task} onPress={onOpenTask} now={now} />
      </View>
    </View>
  );
}

/** All tasks grouped into category sections, with a done toggle per task and the overall % ready. */
export function TaskList({ tasks, onToggleDone, onOpenTask, onAsk, now = new Date() }: Props) {
  return (
    <ScrollView contentContainerStyle={{ gap: 24, padding: 24 }}>
      <Text style={{ fontSize: 16, fontWeight: '600' }}>{`${percentReady(tasks)}% ready`}</Text>
      {tasks.length === 0 ? <Text style={{ color: '#6b7280' }}>No tasks yet</Text> : null}
      {groupByCategory(tasks).map(([category, group]) => (
        <View key={category}>
          <Text accessibilityRole="header" style={{ fontSize: 18, fontWeight: '600', marginBottom: 4 }}>
            {categoryLabel(category)}
          </Text>
          {group.map((task) => (
            <TaskListRow key={task.id} task={task} onToggleDone={onToggleDone} onOpenTask={onOpenTask} now={now} />
          ))}
          {onAsk ? (
            <AskChip
              label={`Ask about ${categoryLabel(category)}`}
              question={`What should I know about the ${categoryLabel(category).toLowerCase()} part of my move?`}
              onAsk={onAsk}
            />
          ) : null}
        </View>
      ))}
    </ScrollView>
  );
}
