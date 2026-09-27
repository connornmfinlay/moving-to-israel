import { Pressable, Text, View } from 'react-native';
import { daysUntil } from '../logic/dates';
import { type ProgressTask, percentReady } from '../logic/progress';
import { CATEGORIES } from '../plan/templates';
import {
  Badge,
  Card,
  Checkbox,
  EmptyState,
  Icon,
  type IconName,
  ListRow,
  Screen,
  colors,
  radii,
  spacing,
  typography,
} from '../ui';
import { type TaskRowTask, dueLabel } from './TaskRow';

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

const CATEGORY_ICONS: Record<string, IconName> = {
  immigration: 'airplane-outline',
  housing: 'home-outline',
  money: 'wallet-outline',
  healthcare: 'medkit-outline',
  work: 'briefcase-outline',
  packing: 'cube-outline',
  travel: 'map-outline',
  'home-admin': 'document-text-outline',
  'after-arrival': 'flag-outline',
};

function TaskListRow({ task, onToggleDone, onOpenTask, now }: {
  task: TaskListTask;
  onToggleDone: (id: number) => void;
  onOpenTask: (id: number) => void;
  now: Date;
}) {
  const days = daysUntil(task.deadline, now);
  const overdue = !task.done && days !== null && days < 0;
  const label = dueLabel(task.deadline, now);
  return (
    <View
      testID={`task-${task.id}`}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        paddingHorizontal: spacing.xs,
        borderRadius: radii.md,
        backgroundColor: overdue ? colors.dangerSoft : undefined,
      }}
    >
      <Checkbox
        checked={task.done}
        onToggle={() => onToggleDone(task.id)}
        accessibilityLabel={`Mark ${task.title} ${task.done ? 'not done' : 'done'}`}
      />
      <View style={{ flex: 1 }}>
        <ListRow
          title={task.title}
          subtitle={label}
          accessory={overdue ? <Icon name="alert-circle" size={18} color={colors.danger} /> : undefined}
          onPress={() => onOpenTask(task.id)}
          accessibilityLabel={`${task.title}, ${label}`}
        />
      </View>
    </View>
  );
}

/** Small ghost-style link that opens the assistant with a prefilled question. */
function AskLink({ label, question, onAsk }: { label: string; question: string; onAsk: (question: string) => void }) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      onPress={() => onAsk(question)}
      hitSlop={8}
      style={({ pressed }) => ({
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xxs,
        paddingVertical: spacing.xxs,
        paddingHorizontal: spacing.xs,
        borderRadius: radii.md,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Icon name="sparkles-outline" size={16} color={colors.primary} />
      <Text style={{ ...typography.caption, color: colors.primary, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

/** All tasks grouped into category sections, with a done toggle per task and the overall % ready. */
export function TaskList({ tasks, onToggleDone, onOpenTask, onAsk, now = new Date() }: Props) {
  const percent = percentReady(tasks);
  return (
    <Screen>
      <Card style={{ gap: spacing.xs }}>
        <Text style={typography.headline}>{`${percent}% ready`}</Text>
        <View style={{ height: spacing.xs, borderRadius: radii.pill, backgroundColor: colors.primaryTint }}>
          <View
            style={{ width: `${percent}%`, height: '100%', borderRadius: radii.pill, backgroundColor: colors.primary }}
          />
        </View>
      </Card>
      {tasks.length === 0 ? (
        <EmptyState icon="checkbox-outline" title="No tasks yet" message="Tasks from your move plan will appear here." />
      ) : null}
      {groupByCategory(tasks).map(([category, group]) => (
        <View key={category} testID={`section-${category}`} style={{ gap: spacing.xs }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.xxs }}>
            <Icon name={CATEGORY_ICONS[category] ?? 'list-outline'} size={18} color={colors.primary} />
            <Text accessibilityRole="header" style={{ ...typography.headline, flex: 1 }}>
              {categoryLabel(category)}
            </Text>
            <Badge label={`${group.filter((t) => t.done).length}/${group.length}`} tone="primary" />
          </View>
          <Card style={{ paddingVertical: spacing.xxs, paddingHorizontal: spacing.xs }}>
            {group.map((task) => (
              <TaskListRow key={task.id} task={task} onToggleDone={onToggleDone} onOpenTask={onOpenTask} now={now} />
            ))}
            {onAsk ? (
              <AskLink
                label={`Ask about ${categoryLabel(category)}`}
                question={`What should I know about the ${categoryLabel(category).toLowerCase()} part of my move?`}
                onAsk={onAsk}
              />
            ) : null}
          </Card>
        </View>
      ))}
    </Screen>
  );
}
