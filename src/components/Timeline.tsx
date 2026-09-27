import { Pressable, ScrollView, Text, View } from 'react-native';
import { type TimelinePhase, assignToPhases, timelinePhases } from '../logic/timeline';
import { TaskRow, type TaskRowTask } from './TaskRow';

export type TimelineTask = TaskRowTask & { done: boolean | null };

type Props = {
  moveDate: string | null;
  tasks: readonly TimelineTask[];
  onOpenTask: (id: number) => void;
  onOpenSettings: () => void;
  now?: Date;
};

const LINE = '#d1d5db';

function countLabel(tasks: readonly TimelineTask[]): string {
  const done = tasks.filter((task) => task.done).length;
  return `${tasks.length - done} open · ${done} done`;
}

function PhaseNode({ testID, title, subtitle, state, tasks, onOpenTask, now, last }: {
  testID: string;
  title: string;
  subtitle?: string;
  state: TimelinePhase['state'];
  tasks: readonly TimelineTask[];
  onOpenTask: (id: number) => void;
  now: Date;
  last: boolean;
}) {
  const current = state === 'current';
  return (
    <View testID={testID} style={{ flexDirection: 'row', gap: 12, opacity: state === 'past' ? 0.5 : 1 }}>
      <View style={{ alignItems: 'center', width: 16 }}>
        <View
          style={{
            width: current ? 16 : 12,
            height: current ? 16 : 12,
            borderRadius: 8,
            marginTop: 4,
            backgroundColor: current ? '#2563eb' : state === 'past' ? '#9ca3af' : 'white',
            borderWidth: 2,
            borderColor: current ? '#2563eb' : '#9ca3af',
          }}
        />
        {last ? null : <View style={{ flex: 1, width: 2, backgroundColor: LINE }} />}
      </View>
      <View style={{ flex: 1, paddingBottom: 24 }}>
        <Text accessibilityRole="header" style={{ fontSize: 16, fontWeight: '600' }}>{title}</Text>
        {current ? <Text style={{ color: '#2563eb', fontWeight: '600' }}>You are here</Text> : null}
        {subtitle ? <Text style={{ color: '#6b7280' }}>{subtitle}</Text> : null}
        <Text style={{ color: '#6b7280' }}>{countLabel(tasks)}</Text>
        {tasks.map((task) => (
          <TaskRow key={task.id} task={task} onPress={onOpenTask} now={now} />
        ))}
      </View>
    </View>
  );
}

/** Vertical timeline of move phases with the tasks falling in each. */
export function Timeline({ moveDate, tasks, onOpenTask, onOpenSettings, now = new Date() }: Props) {
  const phases = timelinePhases(moveDate, now);
  if (phases.length === 0) {
    return (
      <View style={{ padding: 24, gap: 12, alignItems: 'center' }}>
        <Text style={{ fontSize: 16, textAlign: 'center' }}>
          Set your move date to see your timeline.
        </Text>
        <Pressable accessibilityRole="link" onPress={onOpenSettings}>
          <Text style={{ color: '#2563eb' }}>Go to settings</Text>
        </Pressable>
      </View>
    );
  }
  const { phases: groups, unscheduled } = assignToPhases(phases, [...tasks], now);
  const hasUnscheduled = unscheduled.length > 0;
  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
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
          last
        />
      ) : null}
    </ScrollView>
  );
}
