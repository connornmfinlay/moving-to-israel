import { Pressable, Text, View } from 'react-native';
import { type TimelinePhase, assignToPhases, timelinePhases } from '../logic/timeline';
import { Badge, Card, EmptyState, Icon, Screen, colors, radii, spacing, typography } from '../ui';
import { TaskRow, type TaskRowTask } from './TaskRow';

export type TimelineTask = TaskRowTask & { done: boolean | null };

type Props = {
  moveDate: string | null;
  tasks: readonly TimelineTask[];
  onOpenTask: (id: number) => void;
  onOpenSettings: () => void;
  now?: Date;
};

const NODE = 14;
const CURRENT_NODE = 20;
const RAIL = CURRENT_NODE + spacing.xs;

function countLabel(tasks: readonly TimelineTask[]): string {
  const done = tasks.filter((task) => task.done).length;
  return `${tasks.length - done} open · ${done} done`;
}

/** Filled for past phases, ringed for the current one, hollow for what's ahead. */
function Node({ state }: { state: TimelinePhase['state'] }) {
  if (state === 'current') {
    return (
      <View
        style={{
          width: CURRENT_NODE,
          height: CURRENT_NODE,
          borderRadius: radii.pill,
          backgroundColor: colors.primary,
          borderWidth: 4,
          borderColor: colors.primaryTint,
        }}
      />
    );
  }
  const past = state === 'past';
  return (
    <View
      style={{
        width: NODE,
        height: NODE,
        marginTop: (CURRENT_NODE - NODE) / 2,
        borderRadius: radii.pill,
        backgroundColor: past ? colors.textMuted : colors.surface,
        borderWidth: 2,
        borderColor: past ? colors.textMuted : colors.primaryLight,
      }}
    />
  );
}

function PhaseNode({ testID, title, subtitle, state, tasks, onOpenTask, now, first, last }: {
  testID: string;
  title: string;
  subtitle?: string;
  state: TimelinePhase['state'];
  tasks: readonly TimelineTask[];
  onOpenTask: (id: number) => void;
  now: Date;
  first: boolean;
  last: boolean;
}) {
  const current = state === 'current';
  return (
    <View testID={testID} style={{ flexDirection: 'row', gap: spacing.sm, opacity: state === 'past' ? 0.5 : 1 }}>
      <View style={{ alignItems: 'center', width: RAIL }}>
        <View style={{ height: spacing.md, width: 2, backgroundColor: first ? 'transparent' : colors.border }} />
        <Node state={state} />
        {last ? null : <View style={{ flex: 1, width: 2, backgroundColor: colors.border }} />}
      </View>
      <View style={{ flex: 1, paddingBottom: spacing.md }}>
        <Card style={[{ gap: spacing.xxs }, current && { borderWidth: 1, borderColor: colors.primary }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flexWrap: 'wrap' }}>
            <Text accessibilityRole="header" style={typography.headline}>{title}</Text>
            {current ? <Badge label="You are here" tone="primary" /> : null}
          </View>
          {subtitle ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xxs }}>
              <Icon name="calendar-outline" size={14} color={colors.textSecondary} />
              <Text style={typography.caption}>{subtitle}</Text>
            </View>
          ) : null}
          <Text style={{ ...typography.overline, marginTop: spacing.xxs }}>{countLabel(tasks)}</Text>
          {tasks.length > 0 ? (
            <View style={{ marginTop: spacing.xxs, borderTopWidth: 1, borderTopColor: colors.hairline }}>
              {tasks.map((task) => (
                <TaskRow key={task.id} task={task} onPress={onOpenTask} now={now} />
              ))}
            </View>
          ) : null}
        </Card>
      </View>
    </View>
  );
}

/** Vertical timeline of move phases with the tasks falling in each. */
export function Timeline({ moveDate, tasks, onOpenTask, onOpenSettings, now = new Date() }: Props) {
  const phases = timelinePhases(moveDate, now);
  if (phases.length === 0) {
    return (
      <Screen>
        <EmptyState icon="git-commit-outline" title="Set your move date to see your timeline." />
        <Pressable accessibilityRole="link" onPress={onOpenSettings} hitSlop={8} style={{ alignSelf: 'center' }}>
          <Text style={{ ...typography.headline, color: colors.primary }}>Go to settings</Text>
        </Pressable>
      </Screen>
    );
  }
  const { phases: groups, unscheduled } = assignToPhases(phases, [...tasks], now);
  const hasUnscheduled = unscheduled.length > 0;
  return (
    <Screen>
      <View>
        {groups.map(({ phase, tasks: phaseTasks }, i) => (
          <PhaseNode
            key={phase.key}
            testID={`phase-${phase.key}`}
            title={phase.label}
            subtitle={`${phase.start} – ${phase.end}`}
            state={phase.state}
            tasks={phaseTasks}
            onOpenTask={onOpenTask}
            now={now}
            first={i === 0}
            last={!hasUnscheduled && i === groups.length - 1}
          />
        ))}
        {hasUnscheduled ? (
          <PhaseNode
            testID="phase-unscheduled"
            title="Unscheduled"
            state="future"
            tasks={unscheduled}
            onOpenTask={onOpenTask}
            now={now}
            first={groups.length === 0}
            last
          />
        ) : null}
      </View>
    </Screen>
  );
}
